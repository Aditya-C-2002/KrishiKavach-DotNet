using System.ComponentModel.DataAnnotations;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.DTOs;

public class InsuranceApplicationRequestDto
{
    [Range(0.0001, double.MaxValue, ErrorMessage = "Coverage amount must be greater than 0")]
    public double CoverageAmount { get; set; }

    [Range(0.0001, double.MaxValue, ErrorMessage = "Premium rate must be greater than 0")]
    public double PremiumRate { get; set; }

    [Required(ErrorMessage = "Application date is required")]
    public DateOnly ApplicationDate { get; set; }

    [Required(ErrorMessage = "Farmer ID is required")]
    public long FarmerId { get; set; }

    [Required(ErrorMessage = "Crop ID is required")]
    public long CropId { get; set; }

    [Required(ErrorMessage = "Insurance Plan ID is required")]
    public long InsurancePlanId { get; set; }

    [Required(ErrorMessage = "Insurer ID is required")]
    public long InsurerId { get; set; }
}

public class InsuranceApplicationResponseDto
{
    public long ApplicationId { get; set; }
    public double CoverageAmount { get; set; }
    public double PremiumRate { get; set; }
    public double PremiumAmount { get; set; }
    public ApplicationStatus ApplicationStatus { get; set; }
    public PaymentStatus PaymentStatus { get; set; }
    public DateOnly ApplicationDate { get; set; }

    public string? AadhaarDocumentPath { get; set; }
    public string? LandDocumentPath { get; set; }
    public string? CropPhotoPath { get; set; }

    public long FarmerId { get; set; }
    public string FarmerName { get; set; } = string.Empty;

    public long CropId { get; set; }
    public string CropName { get; set; } = string.Empty;

    public long InsurancePlanId { get; set; }
    public string InsurancePlanName { get; set; } = string.Empty;

    public long InsurerId { get; set; }
    public string InsurerName { get; set; } = string.Empty;
}

public class PayPremiumRequestDto
{
    public string? PaymentMethod { get; set; } = "RAZORPAY";
    public string? RazorpayOrderId { get; set; }
    public string? RazorpayPaymentId { get; set; }
    public string? RazorpaySignature { get; set; }
}
