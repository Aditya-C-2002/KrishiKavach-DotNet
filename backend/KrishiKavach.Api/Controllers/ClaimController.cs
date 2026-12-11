using System.Text.Json;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("claims")]
[Authorize(Roles = "FARMER,INSPECTOR,INSURER,ADMIN")]
public class ClaimController : ControllerBase
{
    private readonly IClaimService _claimService;

    public ClaimController(IClaimService claimService)
    {
        _claimService = claimService;
    }

    [HttpPost]
    [Consumes("application/json")]
    [Authorize(Roles = "FARMER")]
    public async Task<ActionResult<ClaimResponseDto>> SubmitClaimJson([FromBody] ClaimRequestDto request)
    {
        var response = await _claimService.SubmitClaimAsync(request);
        return CreatedAtAction(nameof(GetClaimById), new { claimId = response.ClaimId }, response);
    }

    [HttpPost("with-documents")]
    [Consumes("multipart/form-data")]
    [Authorize(Roles = "FARMER")]
    public async Task<ActionResult<ClaimResponseDto>> SubmitClaimWithDocuments(
        [FromForm] long? policyId,
        [FromForm] string? claimDate,
        [FromForm] string? lossReason,
        [FromForm] string? remark,
        [FromForm] double? damagePercentage,
        [FromForm] double? damageAmount,
        [FromForm] double? damageAmt,
        [FromForm] string? claim,
        IFormFile? damagePhoto,
        IFormFile? damagePhotoFile,
        IFormFile? claimDocument,
        IFormFile? claimDoc,
        IFormFile? claimDocumentFile)
    {
        ClaimRequestDto? requestDto = null;

        if (!string.IsNullOrWhiteSpace(claim))
        {
            requestDto = JsonSerializer.Deserialize<ClaimRequestDto>(
                claim,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        }

        requestDto ??= new ClaimRequestDto
        {
            PolicyId = policyId ?? throw new BadRequestException("PolicyId is required."),
            ClaimDate = string.IsNullOrWhiteSpace(claimDate)
                ? DateOnly.FromDateTime(DateTime.UtcNow)
                : DateOnly.Parse(claimDate),
            LossReason = lossReason,
            Remark = remark,
            DamagePercentage = damagePercentage,
            DamageAmount = damageAmount ?? damageAmt
        };

        var response = await _claimService.SubmitClaimAsync(
            requestDto,
            damagePhoto ?? damagePhotoFile,
            claimDocument ?? claimDoc ?? claimDocumentFile);

        return CreatedAtAction(nameof(GetClaimById), new { claimId = response.ClaimId }, response);
    }

    [HttpGet]
    public async Task<ActionResult<List<ClaimResponseDto>>> GetAllClaims()
    {
        return Ok(await _claimService.GetAllClaimsAsync());
    }

    [HttpGet("{claimId:long}")]
    public async Task<ActionResult<ClaimResponseDto>> GetClaimById(long claimId)
    {
        return Ok(await _claimService.GetClaimByIdAsync(claimId));
    }

    [HttpGet("farmer/{farmerId:long}")]
    public async Task<ActionResult<List<ClaimResponseDto>>> GetClaimsByFarmerId(long farmerId)
    {
        return Ok(await _claimService.GetClaimsByFarmerIdAsync(farmerId));
    }

    [HttpGet("policy/{policyId:long}")]
    public async Task<ActionResult<List<ClaimResponseDto>>> GetClaimsByPolicyId(long policyId)
    {
        return Ok(await _claimService.GetClaimsByPolicyIdAsync(policyId));
    }

    [HttpGet("inspector/{inspectorId:long}")]
    public async Task<ActionResult<List<ClaimResponseDto>>> GetClaimsByInspectorId(long inspectorId)
    {
        return Ok(await _claimService.GetClaimsByInspectorIdAsync(inspectorId));
    }

    [HttpGet("insurer/{insurerId:long}")]
    public async Task<ActionResult<List<ClaimResponseDto>>> GetClaimsByInsurerId(long insurerId)
    {
        return Ok(await _claimService.GetClaimsByInsurerIdAsync(insurerId));
    }

    [HttpGet("status/{status}")]
    public async Task<ActionResult<List<ClaimResponseDto>>> GetClaimsByStatus(ClaimStatus status)
    {
        return Ok(await _claimService.GetClaimsByStatusAsync(status));
    }

    [HttpPut("{claimId:long}/assign/{inspectorId:long}")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<ClaimResponseDto>> AssignInspector(long claimId, long inspectorId)
    {
        return Ok(await _claimService.AssignInspectorAsync(claimId, inspectorId));
    }

    [HttpPut("{claimId:long}/approve")]
    [Authorize(Roles = "INSPECTOR,ADMIN")]
    public async Task<ActionResult<ClaimResponseDto>> ApproveClaimByInspector(
        long claimId,
        [FromQuery] bool? isApproved = null,
        [FromQuery] string? remarks = null)
    {
        IFormFile? inspectionReport = null;
        if (Request.HasFormContentType)
        {
            var form = await Request.ReadFormAsync();
            inspectionReport = form.Files.GetFile("inspectionReport");
        }

        return Ok(await _claimService.ApproveByInspectorAsync(claimId, inspectionReport, isApproved, remarks));
    }

    [HttpPut("{claimId:long}/reject")]
    [Authorize(Roles = "INSPECTOR,ADMIN")]
    public async Task<ActionResult<ClaimResponseDto>> RejectClaimByInspector(long claimId, [FromQuery] string remark)
    {
        return Ok(await _claimService.RejectByInspectorAsync(claimId, remark));
    }

    [HttpPut("{claimId:long}/settle")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<ClaimResponseDto>> SettleClaimByInsurer(
        long claimId,
        [FromQuery] double compensationAmount)
    {
        return Ok(await _claimService.SettleByInsurerAsync(claimId, compensationAmount));
    }

    [HttpPut("{claimId:long}/insurer-reject")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<ClaimResponseDto>> RejectClaimByInsurer(long claimId, [FromQuery] string remark)
    {
        return Ok(await _claimService.RejectByInsurerAsync(claimId, remark));
    }

    [HttpDelete("{claimId:long}")]
    [Authorize(Roles = "FARMER,ADMIN")]
    public async Task<ActionResult<ClaimResponseDto>> SoftDeleteClaim(long claimId)
    {
        return Ok(await _claimService.SetDeletedAsync(claimId, true));
    }

    [HttpPut("{claimId:long}/restore")]
    [Authorize(Roles = "FARMER,ADMIN")]
    public async Task<ActionResult<ClaimResponseDto>> RestoreClaim(long claimId)
    {
        return Ok(await _claimService.SetDeletedAsync(claimId, false));
    }
}
