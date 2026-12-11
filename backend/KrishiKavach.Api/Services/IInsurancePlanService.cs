using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.Services;

public interface IInsurancePlanService
{
    Task<InsurancePlanResponseDto> AddNewPlanAsync(InsurancePlanRequestDto request);
    Task<InsurancePlanResponseDto> GetPlanByIdAsync(long planId);
    Task<List<InsurancePlanResponseDto>> GetAllPlansAsync();
    Task<InsurancePlanResponseDto> UpdatePlanAsync(long planId, InsurancePlanRequestDto request);
    Task<List<InsurancePlanResponseDto>> GetPlansByNameAsync(string planName);
    Task<List<InsurancePlanResponseDto>> GetPlansBySeasonAsync(Season season);
    Task<List<InsurancePlanResponseDto>> GetPlansByCropTypeAsync(CropType cropType);
    Task<List<InsurancePlanResponseDto>> GetPlansByStatusAsync(PlanStatus status);
    Task<List<InsurancePlanResponseDto>> GetPlansByInsurerIdAsync(long insurerId);
    Task<List<InsurancePlanResponseDto>> GetPlansBySeasonAndCropTypeAsync(Season season, CropType cropType);
    Task<InsurancePlanResponseDto> UpdatePlanStatusAsync(long planId, PlanStatus status);
    Task<InsurancePlanResponseDto> SetDeletedAsync(long planId, bool deleted);
}
