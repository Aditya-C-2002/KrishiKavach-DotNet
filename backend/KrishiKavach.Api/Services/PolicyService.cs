using System.Linq.Expressions;
using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

public class PolicyService : IPolicyService
{
    private readonly AppDbContext _db;

    public PolicyService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<PolicyResponseDto> AddNewPolicyAsync(PolicyRequestDto request)
    {
        var application = await FindApprovedApplicationAsync(request.ApplicationId);

        if (await _db.Policies.AnyAsync(p => p.ApplicationId == request.ApplicationId && !p.Deleted))
        {
            throw new ConflictException("Policy already exists for this insurance application.");
        }

        var policy = new Policy
        {
            PolicyNumber = string.IsNullOrWhiteSpace(request.PolicyNumber)
                ? $"POL-{Guid.NewGuid().ToString("N")[..8].ToUpperInvariant()}"
                : request.PolicyNumber.Trim(),
            ApplicationId = application.ApplicationId,
            CoverageAmount = application.CoverageAmount,
            PremiumAmount = application.PremiumAmount,
            StartDate = request.StartDate.ToDateTime(TimeOnly.MinValue),
            EndDate = request.EndDate.ToDateTime(TimeOnly.MinValue),
            Status = PolicyStatus.ACTIVE,
            Deleted = false
        };

        _db.Policies.Add(policy);
        await _db.SaveChangesAsync();

        policy.Application = application;
        return MapToDto(policy);
    }

    public async Task<PolicyResponseDto> GetPolicyByIdAsync(long policyId)
    {
        var policy = await _db.Policies
            .AsNoTracking()
            .Include(p => p.Application!).ThenInclude(a => a.Farmer)
            .Include(p => p.Application!).ThenInclude(a => a.Crop)
            .FirstOrDefaultAsync(p => p.PolicyId == policyId && !p.Deleted)
            ?? throw new ResourceNotFoundException($"Policy not found with id : {policyId}");

        return MapToDto(policy);
    }

    public Task<List<PolicyResponseDto>> GetAllPoliciesAsync()
        => QueryPoliciesAsync(p => !p.Deleted);

    public async Task<PolicyResponseDto> UpdatePolicyAsync(long policyId, PolicyRequestDto request)
    {
        var policy = await _db.Policies
            .FirstOrDefaultAsync(p => p.PolicyId == policyId && !p.Deleted)
            ?? throw new ResourceNotFoundException($"Policy not found with id : {policyId}");

        var application = await FindApprovedApplicationAsync(request.ApplicationId);

        if (policy.ApplicationId != request.ApplicationId
            && await _db.Policies.AnyAsync(p => p.ApplicationId == request.ApplicationId && !p.Deleted))
        {
            throw new ConflictException("Policy already exists for this insurance application.");
        }

        policy.ApplicationId = application.ApplicationId;
        policy.CoverageAmount = application.CoverageAmount;
        policy.PremiumAmount = application.PremiumAmount;
        policy.StartDate = request.StartDate.ToDateTime(TimeOnly.MinValue);
        policy.EndDate = request.EndDate.ToDateTime(TimeOnly.MinValue);

        await _db.SaveChangesAsync();

        policy.Application = application;
        return MapToDto(policy);
    }

    public async Task<PolicyResponseDto> GetPolicyByApplicationIdAsync(long applicationId)
    {
        var policy = await _db.Policies
            .AsNoTracking()
            .Include(p => p.Application!).ThenInclude(a => a.Farmer)
            .Include(p => p.Application!).ThenInclude(a => a.Crop)
            .FirstOrDefaultAsync(p => p.ApplicationId == applicationId && !p.Deleted)
            ?? throw new ResourceNotFoundException($"Policy not found for application id : {applicationId}");

        return MapToDto(policy);
    }

    public Task<List<PolicyResponseDto>> GetPoliciesByFarmerIdAsync(long farmerId)
        => QueryPoliciesAsync(p => !p.Deleted && p.Application != null && p.Application.FarmerId == farmerId);

    public Task<List<PolicyResponseDto>> GetPoliciesByInsurerIdAsync(long insurerId)
        => QueryPoliciesAsync(p => !p.Deleted && p.Application != null && p.Application.InsurerId == insurerId);

    public async Task<PolicyResponseDto> SetDeletedAsync(long policyId, bool deleted)
    {
        var policy = await _db.Policies
            .Include(p => p.Application!).ThenInclude(a => a.Farmer)
            .Include(p => p.Application!).ThenInclude(a => a.Crop)
            .FirstOrDefaultAsync(p => p.PolicyId == policyId)
            ?? throw new ResourceNotFoundException($"Policy not found with id : {policyId}");

        if (policy.Deleted == deleted)
        {
            throw new BadRequestException(deleted
                ? "Policy is already deleted."
                : "Policy is already active.");
        }

        policy.Deleted = deleted;
        await _db.SaveChangesAsync();
        return MapToDto(policy);
    }

    private async Task<InsuranceApplication> FindApprovedApplicationAsync(long applicationId)
    {
        var application = await _db.InsuranceApplications
            .Include(a => a.Farmer)
            .Include(a => a.Crop)
            .FirstOrDefaultAsync(a => a.ApplicationId == applicationId && !a.Deleted)
            ?? throw new ResourceNotFoundException($"Insurance application not found with id : {applicationId}");

        if (application.ApplicationStatus != ApplicationStatus.APPROVED)
        {
            throw new BadRequestException("Policy can only be created for an approved insurance application.");
        }

        return application;
    }

    private async Task<List<PolicyResponseDto>> QueryPoliciesAsync(Expression<Func<Policy, bool>> predicate)
    {
        var rows = await _db.Policies
            .AsNoTracking()
            .Where(predicate)
            .OrderBy(p => p.PolicyId)
            .Select(p => new
            {
                p.PolicyId,
                p.PolicyNumber,
                p.CoverageAmount,
                p.PremiumAmount,
                p.StartDate,
                p.EndDate,
                p.Status,
                p.ApplicationId,
                ApplicationStatus = p.Application != null ? (ApplicationStatus?)p.Application.ApplicationStatus : null,
                FarmerId = p.Application != null ? (long?)p.Application.FarmerId : null,
                FarmerName = p.Application != null ? p.Application.Farmer.FullName : null,
                CropId = p.Application != null ? (long?)p.Application.CropId : null,
                CropName = p.Application != null ? p.Application.Crop.CropName : null
            })
            .ToListAsync();

        return rows.Select(p => new PolicyResponseDto
        {
            PolicyId = p.PolicyId,
            PolicyNumber = p.PolicyNumber,
            CoverageAmount = p.CoverageAmount,
            PremiumAmount = p.PremiumAmount,
            StartDate = DateOnly.FromDateTime(p.StartDate),
            EndDate = DateOnly.FromDateTime(p.EndDate),
            Status = p.Status,
            ApplicationId = p.ApplicationId,
            ApplicationStatus = p.ApplicationStatus,
            FarmerId = p.FarmerId,
            FarmerName = p.FarmerName,
            CropId = p.CropId,
            CropName = p.CropName
        }).ToList();
    }

    private static PolicyResponseDto MapToDto(Policy p) => new()
    {
        PolicyId = p.PolicyId,
        PolicyNumber = p.PolicyNumber,
        CoverageAmount = p.CoverageAmount,
        PremiumAmount = p.PremiumAmount,
        StartDate = DateOnly.FromDateTime(p.StartDate),
        EndDate = DateOnly.FromDateTime(p.EndDate),
        Status = p.Status,
        ApplicationId = p.ApplicationId,
        ApplicationStatus = p.Application?.ApplicationStatus,
        FarmerId = p.Application?.FarmerId,
        FarmerName = p.Application?.Farmer?.FullName,
        CropId = p.Application?.CropId,
        CropName = p.Application?.Crop?.CropName
    };
}
