using System.Text.Json;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("insurance-applications")]
[Authorize(Roles = "FARMER,INSURER,ADMIN")]
public class InsuranceApplicationController : ControllerBase
{
    private readonly IInsuranceApplicationService _applicationService;

    public InsuranceApplicationController(IInsuranceApplicationService applicationService)
    {
        _applicationService = applicationService;
    }

    [HttpPost]
    [Consumes("application/json")]
    public async Task<ActionResult<InsuranceApplicationResponseDto>> AddNewApplication(
        [FromBody] InsuranceApplicationRequestDto request)
    {
        var response = await _applicationService.AddNewApplicationAsync(request);
        return CreatedAtAction(nameof(GetApplicationById), new { applicationId = response.ApplicationId }, response);
    }

    [HttpPost("with-documents")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<InsuranceApplicationResponseDto>> AddNewApplicationWithDocuments(
        [FromForm] long? farmerId,
        [FromForm] long? cropId,
        [FromForm] long? insurancePlanId,
        [FromForm] long? insurerId,
        [FromForm] double? coverageAmount,
        [FromForm] double? premiumRate,
        [FromForm] string? applicationDate,
        [FromForm] string? application,
        IFormFile? landRecordDoc,
        IFormFile? landRecord,
        IFormFile? cropPhotoDoc,
        IFormFile? cropPhoto,
        IFormFile? aadhaarDoc,
        IFormFile? aadhaar)
    {
        InsuranceApplicationRequestDto? requestDto = null;

        if (!string.IsNullOrWhiteSpace(application))
        {
            requestDto = JsonSerializer.Deserialize<InsuranceApplicationRequestDto>(
                application,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        }

        requestDto ??= new InsuranceApplicationRequestDto
        {
            FarmerId = farmerId ?? throw new BadRequestException("FarmerId is required."),
            CropId = cropId ?? throw new BadRequestException("CropId is required."),
            InsurancePlanId = insurancePlanId ?? throw new BadRequestException("InsurancePlanId is required."),
            InsurerId = insurerId ?? throw new BadRequestException("InsurerId is required."),
            CoverageAmount = coverageAmount ?? throw new BadRequestException("CoverageAmount is required."),
            PremiumRate = premiumRate ?? throw new BadRequestException("PremiumRate is required."),
            ApplicationDate = string.IsNullOrWhiteSpace(applicationDate)
                ? DateOnly.FromDateTime(DateTime.UtcNow)
                : DateOnly.Parse(applicationDate)
        };

        var response = await _applicationService.AddNewApplicationAsync(
            requestDto,
            landRecordDoc ?? landRecord,
            cropPhotoDoc ?? cropPhoto,
            aadhaarDoc ?? aadhaar);

        return CreatedAtAction(nameof(GetApplicationById), new { applicationId = response.ApplicationId }, response);
    }

    [HttpPost("{applicationId:long}/documents")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<string>> UploadDocuments(
        long applicationId,
        IFormFile? aadhaar,
        IFormFile? landDocument,
        IFormFile? cropPhoto)
    {
        await _applicationService.UploadDocumentsAsync(applicationId, aadhaar, landDocument, cropPhoto);
        return Ok("Documents uploaded successfully.");
    }

    [HttpGet("{applicationId:long}")]
    public async Task<ActionResult<InsuranceApplicationResponseDto>> GetApplicationById(long applicationId)
    {
        return Ok(await _applicationService.GetApplicationByIdAsync(applicationId));
    }

    [HttpGet]
    public async Task<ActionResult<List<InsuranceApplicationResponseDto>>> GetAllApplications()
    {
        return Ok(await _applicationService.GetAllApplicationsAsync());
    }

    [HttpPut("{applicationId:long}")]
    public async Task<ActionResult<InsuranceApplicationResponseDto>> UpdateApplication(
        long applicationId,
        [FromBody] InsuranceApplicationRequestDto request)
    {
        return Ok(await _applicationService.UpdateApplicationAsync(applicationId, request));
    }

    [HttpGet("farmer/{farmerId:long}")]
    public async Task<ActionResult<List<InsuranceApplicationResponseDto>>> GetApplicationsByFarmerId(long farmerId)
    {
        return Ok(await _applicationService.GetApplicationsByFarmerIdAsync(farmerId));
    }

    [HttpGet("crop/{cropId:long}")]
    public async Task<ActionResult<List<InsuranceApplicationResponseDto>>> GetApplicationsByCropId(long cropId)
    {
        return Ok(await _applicationService.GetApplicationsByCropIdAsync(cropId));
    }

    [HttpGet("status/{status}")]
    public async Task<ActionResult<List<InsuranceApplicationResponseDto>>> GetApplicationsByStatus(ApplicationStatus status)
    {
        return Ok(await _applicationService.GetApplicationsByStatusAsync(status));
    }

    [HttpGet("insurer/{insurerId:long}")]
    public async Task<ActionResult<List<InsuranceApplicationResponseDto>>> GetApplicationsByInsurerId(long insurerId)
    {
        return Ok(await _applicationService.GetApplicationsByInsurerIdAsync(insurerId));
    }

    [HttpGet("payment-status/{paymentStatus}")]
    public async Task<ActionResult<List<InsuranceApplicationResponseDto>>> GetApplicationsByPaymentStatus(PaymentStatus paymentStatus)
    {
        return Ok(await _applicationService.GetApplicationsByPaymentStatusAsync(paymentStatus));
    }

    [HttpPut("{applicationId:long}/status")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<InsuranceApplicationResponseDto>> UpdateApplicationStatus(
        long applicationId,
        [FromQuery] ApplicationStatus status)
    {
        return Ok(await _applicationService.UpdateApplicationStatusAsync(applicationId, status));
    }

    [HttpPut("{applicationId:long}/payment-status")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<InsuranceApplicationResponseDto>> UpdatePaymentStatus(
        long applicationId,
        [FromQuery] PaymentStatus paymentStatus)
    {
        return Ok(await _applicationService.UpdatePaymentStatusAsync(applicationId, paymentStatus));
    }

    [HttpDelete("{applicationId:long}")]
    public async Task<ActionResult<InsuranceApplicationResponseDto>> SoftDeleteApplication(long applicationId)
    {
        return Ok(await _applicationService.SetDeletedAsync(applicationId, true));
    }

    [HttpPut("{applicationId:long}/restore")]
    public async Task<ActionResult<InsuranceApplicationResponseDto>> RestoreApplication(long applicationId)
    {
        return Ok(await _applicationService.SetDeletedAsync(applicationId, false));
    }

    [HttpPost("{applicationId:long}/pay-premium")]
    public async Task<ActionResult<InsuranceApplicationResponseDto>> PayPremium(
        long applicationId,
        [FromBody] PayPremiumRequestDto? request,
        [FromQuery] string paymentMethod = "RAZORPAY")
    {
        var method = !string.IsNullOrWhiteSpace(request?.PaymentMethod)
            ? request.PaymentMethod
            : paymentMethod;

        return Ok(await _applicationService.PayPremiumAsync(applicationId, request, method));
    }
}
