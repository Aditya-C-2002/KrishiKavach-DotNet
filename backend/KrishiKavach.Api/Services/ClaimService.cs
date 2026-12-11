using System.Linq.Expressions;
using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

public class ClaimService : IClaimService
{
    private readonly AppDbContext _db;
    private readonly IFileStorageService _fileStorage;

    public ClaimService(AppDbContext db, IFileStorageService fileStorage)
    {
        _db = db;
        _fileStorage = fileStorage;
    }

    public async Task<ClaimResponseDto> SubmitClaimAsync(
        ClaimRequestDto request,
        IFormFile? damagePhoto = null,
        IFormFile? claimDocument = null)
    {
        var policy = await _db.Policies
            .Include(p => p.Application!).ThenInclude(a => a.Farmer)
            .Include(p => p.Application!).ThenInclude(a => a.Crop)
            .FirstOrDefaultAsync(p => p.PolicyId == request.PolicyId && !p.Deleted)
            ?? throw new ResourceNotFoundException("Policy not found.");

        if (await _db.Claims.AnyAsync(c => c.PolicyId == policy.PolicyId && !c.Deleted))
        {
            throw new ConflictException("Claim has already been submitted for this policy.");
        }

        double calculatedDamage;
        if (request.DamageAmount is > 0)
        {
            calculatedDamage = request.DamageAmount.Value;
        }
        else if (request.DamageAmt is > 0)
        {
            calculatedDamage = request.DamageAmt.Value;
        }
        else if (request.DamagePercentage is > 0)
        {
            calculatedDamage = policy.CoverageAmount * request.DamagePercentage.Value / 100.0;
        }
        else
        {
            calculatedDamage = policy.CoverageAmount > 0 ? policy.CoverageAmount * 0.5 : 25000.0;
        }

        var remarkText = !string.IsNullOrWhiteSpace(request.Remark)
            ? request.Remark.Trim()
            : (!string.IsNullOrWhiteSpace(request.LossReason) ? request.LossReason.Trim() : "Crop Loss Claim");

        var inspectors = await _db.Inspectors
            .Where(i => !i.Deleted)
            .OrderBy(i => i.InspectorId)
            .ToListAsync();

        Inspector? assignedInspector = inspectors.Count > 0
            ? inspectors[Random.Shared.Next(inspectors.Count)]
            : null;

        var claim = new Claim
        {
            PolicyId = policy.PolicyId,
            InspectorId = assignedInspector?.InspectorId,
            ClaimDate = request.ClaimDate.ToDateTime(TimeOnly.MinValue),
            DamageAmount = calculatedDamage,
            CompensationAmount = null,
            ClaimStatus = ClaimStatus.PENDING,
            Remark = remarkText,
            Deleted = false
        };

        if (damagePhoto is not null && damagePhoto.Length > 0)
            claim.DamagePhotoPath = await _fileStorage.StoreFileAsync(damagePhoto);
        if (claimDocument is not null && claimDocument.Length > 0)
            claim.ClaimDocumentPath = await _fileStorage.StoreFileAsync(claimDocument);

        _db.Claims.Add(claim);
        await _db.SaveChangesAsync();

        claim.Policy = policy;
        claim.Inspector = assignedInspector;
        return MapToDto(claim);
    }

    public Task<List<ClaimResponseDto>> GetAllClaimsAsync()
        => QueryClaimsAsync(c => !c.Deleted);

    public async Task<ClaimResponseDto> GetClaimByIdAsync(long claimId)
    {
        var claim = await FindClaimWithDetailsAsync(claimId)
            ?? throw new ResourceNotFoundException("Claim not found.");

        if (claim.Deleted)
        {
            throw new ResourceNotFoundException("Claim not found.");
        }

        return MapToDto(claim);
    }

    public Task<List<ClaimResponseDto>> GetClaimsByFarmerIdAsync(long farmerId)
        => QueryClaimsAsync(c => !c.Deleted && c.Policy.Application != null && c.Policy.Application.FarmerId == farmerId);

    public Task<List<ClaimResponseDto>> GetClaimsByPolicyIdAsync(long policyId)
        => QueryClaimsAsync(c => !c.Deleted && c.PolicyId == policyId);

    public Task<List<ClaimResponseDto>> GetClaimsByInspectorIdAsync(long inspectorId)
        => QueryClaimsAsync(c => !c.Deleted && c.InspectorId == inspectorId);

    public Task<List<ClaimResponseDto>> GetClaimsByInsurerIdAsync(long insurerId)
        => QueryClaimsAsync(c => !c.Deleted && c.Policy.Application != null && c.Policy.Application.InsurerId == insurerId);

    public Task<List<ClaimResponseDto>> GetClaimsByStatusAsync(ClaimStatus status)
        => QueryClaimsAsync(c => !c.Deleted && c.ClaimStatus == status);

    public async Task<ClaimResponseDto> AssignInspectorAsync(long claimId, long inspectorId)
    {
        var claim = await FindActiveClaimAsync(claimId);
        var inspector = await _db.Inspectors.FirstOrDefaultAsync(i => i.InspectorId == inspectorId && !i.Deleted)
            ?? throw new ResourceNotFoundException("Inspector not found.");

        claim.InspectorId = inspector.InspectorId;
        claim.Inspector = inspector;
        if (claim.ClaimStatus == ClaimStatus.PENDING)
        {
            claim.ClaimStatus = ClaimStatus.UNDER_INSPECTION;
        }

        await _db.SaveChangesAsync();
        return MapToDto(claim);
    }

    public async Task<ClaimResponseDto> ApproveByInspectorAsync(
        long claimId,
        IFormFile? inspectionReport,
        bool? isApproved = null,
        string? remarks = null)
    {
        var claim = await FindActiveClaimAsync(claimId);

        if (inspectionReport is not null && inspectionReport.Length > 0)
        {
            claim.InspectionReportPath = await _fileStorage.StoreFileAsync(inspectionReport);
        }

        if (claim.InspectorId is null)
        {
            var fallbackInspector = await _db.Inspectors
                .Where(i => !i.Deleted)
                .OrderBy(i => i.InspectorId)
                .FirstOrDefaultAsync();
            if (fallbackInspector is not null)
            {
                claim.InspectorId = fallbackInspector.InspectorId;
                claim.Inspector = fallbackInspector;
            }
        }

        if (!string.IsNullOrWhiteSpace(remarks))
        {
            claim.Remark = remarks.Trim();
        }

        claim.ClaimStatus = isApproved == false ? ClaimStatus.REJECTED : ClaimStatus.VERIFIED;
        await _db.SaveChangesAsync();

        return MapToDto(claim);
    }

    public Task<ClaimResponseDto> RejectByInspectorAsync(long claimId, string remark)
        => RejectClaimAsync(claimId, remark);

    public async Task<ClaimResponseDto> SettleByInsurerAsync(long claimId, double compensationAmount)
    {
        var claim = await FindActiveClaimAsync(claimId);

        claim.CompensationAmount = compensationAmount;
        claim.ClaimStatus = ClaimStatus.SETTLED;

        await _db.SaveChangesAsync();
        return MapToDto(claim);
    }

    public Task<ClaimResponseDto> RejectByInsurerAsync(long claimId, string remark)
        => RejectClaimAsync(claimId, remark);

    public async Task<ClaimResponseDto> SetDeletedAsync(long claimId, bool deleted)
    {
        var claim = await FindClaimWithDetailsAsync(claimId)
            ?? throw new ResourceNotFoundException("Claim not found.");

        if (claim.Deleted == deleted)
        {
            throw new BadRequestException(deleted
                ? "Claim is already deleted."
                : "Claim is already active.");
        }

        claim.Deleted = deleted;
        await _db.SaveChangesAsync();
        return MapToDto(claim);
    }

    private async Task<ClaimResponseDto> RejectClaimAsync(long claimId, string remark)
    {
        var claim = await FindActiveClaimAsync(claimId);
        claim.ClaimStatus = ClaimStatus.REJECTED;
        claim.Remark = remark;
        await _db.SaveChangesAsync();
        return MapToDto(claim);
    }

    private async Task<Claim> FindActiveClaimAsync(long claimId)
    {
        var claim = await FindClaimWithDetailsAsync(claimId)
            ?? throw new ResourceNotFoundException("Claim not found.");

        if (claim.Deleted)
        {
            throw new ResourceNotFoundException("Claim not found.");
        }

        return claim;
    }

    private Task<Claim?> FindClaimWithDetailsAsync(long claimId)
    {
        return _db.Claims
            .Include(c => c.Inspector)
            .Include(c => c.Policy).ThenInclude(p => p.Application!).ThenInclude(a => a.Farmer)
            .Include(c => c.Policy).ThenInclude(p => p.Application!).ThenInclude(a => a.Crop)
            .FirstOrDefaultAsync(c => c.ClaimId == claimId);
    }

    private async Task<List<ClaimResponseDto>> QueryClaimsAsync(Expression<Func<Claim, bool>> predicate)
    {
        var claims = await _db.Claims
            .AsNoTracking()
            .Include(c => c.Inspector)
            .Include(c => c.Policy).ThenInclude(p => p.Application!).ThenInclude(a => a.Farmer)
            .Include(c => c.Policy).ThenInclude(p => p.Application!).ThenInclude(a => a.Crop)
            .Where(predicate)
            .OrderBy(c => c.ClaimId)
            .ToListAsync();

        return claims.Select(MapToDto).ToList();
    }

    private static ClaimResponseDto MapToDto(Claim c)
    {
        var remarkText = string.IsNullOrWhiteSpace(c.Remark) ? "Crop Loss Claim" : c.Remark;
        double pct = 50.0;
        if (c.Policy?.CoverageAmount > 0 && c.DamageAmount > 0)
        {
            var raw = Math.Round((c.DamageAmount / c.Policy.CoverageAmount) * 100.0);
            pct = raw > 0 ? Math.Min(raw, 100.0) : 50.0;
        }

        return new ClaimResponseDto
        {
            ClaimId = c.ClaimId,
            ClaimDate = DateOnly.FromDateTime(c.ClaimDate),
            DamageAmt = c.DamageAmount,
            DamageAmount = c.DamageAmount,
            DamagePercentage = pct,
            LossReason = remarkText,
            Remark = remarkText,
            CompensationAmount = c.CompensationAmount,
            ClaimStatus = c.ClaimStatus,
            PolicyId = c.PolicyId,
            PolicyNumber = c.Policy?.PolicyNumber ?? string.Empty,
            FarmerId = c.Policy?.Application?.FarmerId,
            FarmerName = c.Policy?.Application?.Farmer?.FullName,
            CropId = c.Policy?.Application?.CropId,
            CropName = c.Policy?.Application?.Crop?.CropName,
            InspectorId = c.InspectorId,
            InspectorName = c.Inspector?.FullName ?? "Unassigned",
            DamagePhotoPath = c.DamagePhotoPath,
            ClaimDocumentPath = c.ClaimDocumentPath,
            InspectionReportPath = c.InspectionReportPath
        };
    }
}
