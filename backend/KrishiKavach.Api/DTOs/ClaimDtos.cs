using System.ComponentModel.DataAnnotations;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.DTOs;

public class ClaimRequestDto
{
    [Required(ErrorMessage = "Claim date is required")]
    public DateOnly ClaimDate { get; set; }

    public double? DamageAmt { get; set; }
    public double? DamageAmount { get; set; }
    public double? DamagePercentage { get; set; }
    public string? Remark { get; set; }
    public string? LossReason { get; set; }

    [Required(ErrorMessage = "Policy ID is required")]
    public long PolicyId { get; set; }
}

public class ClaimResponseDto
{
    public long ClaimId { get; set; }
    public DateOnly ClaimDate { get; set; }
    public double DamageAmt { get; set; }
    public double DamageAmount { get; set; }
    public double DamagePercentage { get; set; }
    public string? LossReason { get; set; }
    public double? CompensationAmount { get; set; }
    public ClaimStatus ClaimStatus { get; set; }
    public string? Remark { get; set; }

    public long PolicyId { get; set; }
    public string PolicyNumber { get; set; } = string.Empty;

    public long? FarmerId { get; set; }
    public string? FarmerName { get; set; }

    public long? CropId { get; set; }
    public string? CropName { get; set; }

    public long? InspectorId { get; set; }
    public string? InspectorName { get; set; }

    public string? DamagePhotoPath { get; set; }
    public string? ClaimDocumentPath { get; set; }
    public string? InspectionReportPath { get; set; }
}
