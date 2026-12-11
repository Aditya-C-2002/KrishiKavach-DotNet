using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Models;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("insurance-plans")]
[Authorize(Roles = "FARMER,INSURER,ADMIN")]
public class InsurancePlanController : ControllerBase
{
    private readonly IInsurancePlanService _planService;

    public InsurancePlanController(IInsurancePlanService planService)
    {
        _planService = planService;
    }

    [HttpPost]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<InsurancePlanResponseDto>> AddNewPlan([FromBody] InsurancePlanRequestDto request)
    {
        var response = await _planService.AddNewPlanAsync(request);
        return CreatedAtAction(nameof(GetPlanById), new { planId = response.PlanId }, response);
    }

    [HttpGet("{planId:long}")]
    public async Task<ActionResult<InsurancePlanResponseDto>> GetPlanById(long planId)
    {
        return Ok(await _planService.GetPlanByIdAsync(planId));
    }

    [HttpGet]
    public async Task<ActionResult<List<InsurancePlanResponseDto>>> GetAllPlans()
    {
        return Ok(await _planService.GetAllPlansAsync());
    }

    [HttpPut("{planId:long}")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<InsurancePlanResponseDto>> UpdatePlan(long planId, [FromBody] InsurancePlanRequestDto request)
    {
        return Ok(await _planService.UpdatePlanAsync(planId, request));
    }

    [HttpGet("search/name")]
    public async Task<ActionResult<List<InsurancePlanResponseDto>>> GetPlansByName([FromQuery] string planName)
    {
        return Ok(await _planService.GetPlansByNameAsync(planName));
    }

    [HttpGet("search/season")]
    public async Task<ActionResult<List<InsurancePlanResponseDto>>> GetPlansBySeason([FromQuery] Season season)
    {
        return Ok(await _planService.GetPlansBySeasonAsync(season));
    }

    [HttpGet("search/crop-type")]
    public async Task<ActionResult<List<InsurancePlanResponseDto>>> GetPlansByCropType([FromQuery] CropType cropType)
    {
        return Ok(await _planService.GetPlansByCropTypeAsync(cropType));
    }

    [HttpGet("search/status")]
    public async Task<ActionResult<List<InsurancePlanResponseDto>>> GetPlansByStatus([FromQuery] PlanStatus status)
    {
        return Ok(await _planService.GetPlansByStatusAsync(status));
    }

    [HttpGet("search/insurer/{insurerId:long}")]
    public async Task<ActionResult<List<InsurancePlanResponseDto>>> GetPlansByInsurerId(long insurerId)
    {
        return Ok(await _planService.GetPlansByInsurerIdAsync(insurerId));
    }

    [HttpGet("search")]
    public async Task<ActionResult<List<InsurancePlanResponseDto>>> GetPlansBySeasonAndCropType(
        [FromQuery] Season season,
        [FromQuery] CropType cropType)
    {
        return Ok(await _planService.GetPlansBySeasonAndCropTypeAsync(season, cropType));
    }

    [HttpPatch("{planId:long}/status")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<InsurancePlanResponseDto>> UpdatePlanStatus(long planId, [FromQuery] PlanStatus status)
    {
        return Ok(await _planService.UpdatePlanStatusAsync(planId, status));
    }

    [HttpDelete("{planId:long}")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<InsurancePlanResponseDto>> SoftDeletePlan(long planId)
    {
        return Ok(await _planService.SetDeletedAsync(planId, true));
    }

    [HttpPut("{planId:long}/restore")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<InsurancePlanResponseDto>> RestorePlan(long planId)
    {
        return Ok(await _planService.SetDeletedAsync(planId, false));
    }
}
