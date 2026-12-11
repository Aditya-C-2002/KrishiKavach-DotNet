using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("policies")]
[Authorize(Roles = "FARMER,INSURER,ADMIN")]
public class PolicyController : ControllerBase
{
    private readonly IPolicyService _policyService;

    public PolicyController(IPolicyService policyService)
    {
        _policyService = policyService;
    }

    [HttpPost]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<PolicyResponseDto>> AddNewPolicy([FromBody] PolicyRequestDto request)
    {
        var response = await _policyService.AddNewPolicyAsync(request);
        return CreatedAtAction(nameof(GetPolicyById), new { policyId = response.PolicyId }, response);
    }

    [HttpGet("{policyId:long}")]
    public async Task<ActionResult<PolicyResponseDto>> GetPolicyById(long policyId)
    {
        return Ok(await _policyService.GetPolicyByIdAsync(policyId));
    }

    [HttpGet]
    public async Task<ActionResult<List<PolicyResponseDto>>> GetAllPolicies()
    {
        return Ok(await _policyService.GetAllPoliciesAsync());
    }

    [HttpPut("{policyId:long}")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<PolicyResponseDto>> UpdatePolicy(long policyId, [FromBody] PolicyRequestDto request)
    {
        return Ok(await _policyService.UpdatePolicyAsync(policyId, request));
    }

    [HttpGet("application/{applicationId:long}")]
    public async Task<ActionResult<PolicyResponseDto>> GetPolicyByApplicationId(long applicationId)
    {
        return Ok(await _policyService.GetPolicyByApplicationIdAsync(applicationId));
    }

    [HttpGet("farmer/{farmerId:long}")]
    public async Task<ActionResult<List<PolicyResponseDto>>> GetPoliciesByFarmerId(long farmerId)
    {
        return Ok(await _policyService.GetPoliciesByFarmerIdAsync(farmerId));
    }

    [HttpGet("insurer/{insurerId:long}")]
    public async Task<ActionResult<List<PolicyResponseDto>>> GetPoliciesByInsurerId(long insurerId)
    {
        return Ok(await _policyService.GetPoliciesByInsurerIdAsync(insurerId));
    }

    [HttpDelete("{policyId:long}")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<PolicyResponseDto>> SoftDeletePolicy(long policyId)
    {
        return Ok(await _policyService.SetDeletedAsync(policyId, true));
    }

    [HttpPut("{policyId:long}/restore")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<PolicyResponseDto>> RestorePolicy(long policyId)
    {
        return Ok(await _policyService.SetDeletedAsync(policyId, false));
    }
}
