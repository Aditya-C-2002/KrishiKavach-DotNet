using System.Linq.Expressions;
using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

public class InsurancePlanService : IInsurancePlanService
{
    private readonly AppDbContext _db;

    public InsurancePlanService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<InsurancePlanResponseDto> AddNewPlanAsync(InsurancePlanRequestDto request)
    {
        var insurer = await ResolveInsurerAsync(request.InsurerId);
        var trimmedName = request.PlanName.Trim();

        if (await _db.InsurancePlans.AnyAsync(p =>
                !p.Deleted
                && p.InsurerId == insurer.InsurerId
                && p.PlanName.ToLower() == trimmedName.ToLower()))
        {
            throw new ConflictException("Insurance plan with this name already exists for this insurer.");
        }

        var plan = new InsurancePlan
        {
            PlanName = trimmedName,
            Season = request.Season,
            CropType = request.CropType,
            CoveragePerHectare = request.CoveragePerHectare,
            PremiumRate = request.PremiumRate,
            ValidityDays = request.ValidityDays,
            Description = request.Description,
            Status = PlanStatus.ACTIVE,
            InsurerId = insurer.InsurerId,
            Deleted = false
        };

        _db.InsurancePlans.Add(plan);
        await _db.SaveChangesAsync();

        plan.Insurer = insurer;
        return MapToDto(plan);
    }

    public async Task<InsurancePlanResponseDto> GetPlanByIdAsync(long planId)
    {
        var plan = await _db.InsurancePlans
            .AsNoTracking()
            .Include(p => p.Insurer)
            .FirstOrDefaultAsync(p => p.PlanId == planId && !p.Deleted)
            ?? throw new ResourceNotFoundException($"Insurance plan not found with id : {planId}");

        return MapToDto(plan);
    }

    public Task<List<InsurancePlanResponseDto>> GetAllPlansAsync()
        => QueryPlansAsync(p => !p.Deleted);

    public async Task<InsurancePlanResponseDto> UpdatePlanAsync(long planId, InsurancePlanRequestDto request)
    {
        var plan = await _db.InsurancePlans
            .Include(p => p.Insurer)
            .FirstOrDefaultAsync(p => p.PlanId == planId && !p.Deleted)
            ?? throw new ResourceNotFoundException($"Insurance plan not found with id : {planId}");

        var insurer = await ResolveInsurerAsync(request.InsurerId);
        var trimmedName = request.PlanName.Trim();

        if (!string.Equals(plan.PlanName, trimmedName, StringComparison.OrdinalIgnoreCase)
            || plan.InsurerId != insurer.InsurerId)
        {
            if (await _db.InsurancePlans.AnyAsync(p =>
                    !p.Deleted
                    && p.PlanId != planId
                    && p.InsurerId == insurer.InsurerId
                    && p.PlanName.ToLower() == trimmedName.ToLower()))
            {
                throw new ConflictException("Insurance plan with this name already exists for this insurer.");
            }
        }

        plan.PlanName = trimmedName;
        plan.Season = request.Season;
        plan.CropType = request.CropType;
        plan.CoveragePerHectare = request.CoveragePerHectare;
        plan.PremiumRate = request.PremiumRate;
        plan.ValidityDays = request.ValidityDays;
        plan.Description = request.Description;
        plan.InsurerId = insurer.InsurerId;
        plan.Insurer = insurer;

        await _db.SaveChangesAsync();
        return MapToDto(plan);
    }

    public Task<List<InsurancePlanResponseDto>> GetPlansByNameAsync(string planName)
    {
        var term = planName.Trim().ToLower();
        return QueryPlansAsync(p => !p.Deleted && p.PlanName.ToLower().Contains(term));
    }

    public Task<List<InsurancePlanResponseDto>> GetPlansBySeasonAsync(Season season)
        => QueryPlansAsync(p => !p.Deleted && p.Season == season);

    public Task<List<InsurancePlanResponseDto>> GetPlansByCropTypeAsync(CropType cropType)
        => QueryPlansAsync(p => !p.Deleted && p.CropType == cropType);

    public Task<List<InsurancePlanResponseDto>> GetPlansByStatusAsync(PlanStatus status)
        => QueryPlansAsync(p => !p.Deleted && p.Status == status);

    public Task<List<InsurancePlanResponseDto>> GetPlansByInsurerIdAsync(long insurerId)
        => QueryPlansAsync(p => !p.Deleted && p.InsurerId == insurerId);

    public Task<List<InsurancePlanResponseDto>> GetPlansBySeasonAndCropTypeAsync(Season season, CropType cropType)
        => QueryPlansAsync(p => !p.Deleted && p.Season == season && p.CropType == cropType);

    public async Task<InsurancePlanResponseDto> UpdatePlanStatusAsync(long planId, PlanStatus status)
    {
        var plan = await _db.InsurancePlans
            .Include(p => p.Insurer)
            .FirstOrDefaultAsync(p => p.PlanId == planId && !p.Deleted)
            ?? throw new ResourceNotFoundException($"Insurance plan not found with id : {planId}");

        plan.Status = status;
        await _db.SaveChangesAsync();
        return MapToDto(plan);
    }

    public async Task<InsurancePlanResponseDto> SetDeletedAsync(long planId, bool deleted)
    {
        var plan = await _db.InsurancePlans
            .Include(p => p.Insurer)
            .FirstOrDefaultAsync(p => p.PlanId == planId)
            ?? throw new ResourceNotFoundException($"Insurance plan not found with id : {planId}");

        if (plan.Deleted == deleted)
        {
            throw new BadRequestException(deleted
                ? "Insurance plan is already deleted."
                : "Insurance plan is already active.");
        }

        plan.Deleted = deleted;
        if (!deleted)
        {
            plan.Status = PlanStatus.ACTIVE;
        }

        await _db.SaveChangesAsync();
        return MapToDto(plan);
    }

    private async Task<Insurer> ResolveInsurerAsync(long insurerOrUserId)
    {
        return await _db.Insurers.FirstOrDefaultAsync(i => i.InsurerId == insurerOrUserId && !i.Deleted)
            ?? await _db.Insurers.FirstOrDefaultAsync(i => i.UserId == insurerOrUserId && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Insurer not found with id : {insurerOrUserId}");
    }

    private async Task<List<InsurancePlanResponseDto>> QueryPlansAsync(Expression<Func<InsurancePlan, bool>> predicate)
    {
        return await _db.InsurancePlans
            .AsNoTracking()
            .Where(predicate)
            .OrderBy(p => p.PlanId)
            .Select(p => new InsurancePlanResponseDto
            {
                PlanId = p.PlanId,
                PlanName = p.PlanName,
                Season = p.Season,
                CropType = p.CropType,
                CoveragePerHectare = p.CoveragePerHectare,
                PremiumRate = p.PremiumRate,
                ValidityDays = p.ValidityDays,
                Description = p.Description,
                Status = p.Status,
                InsurerId = p.InsurerId,
                InsurerName = p.Insurer.CompanyName
            })
            .ToListAsync();
    }

    private static InsurancePlanResponseDto MapToDto(InsurancePlan plan) => new()
    {
        PlanId = plan.PlanId,
        PlanName = plan.PlanName,
        Season = plan.Season,
        CropType = plan.CropType,
        CoveragePerHectare = plan.CoveragePerHectare,
        PremiumRate = plan.PremiumRate,
        ValidityDays = plan.ValidityDays,
        Description = plan.Description,
        Status = plan.Status,
        InsurerId = plan.InsurerId,
        InsurerName = plan.Insurer?.CompanyName ?? string.Empty
    };
}
