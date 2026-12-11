using System.ComponentModel.DataAnnotations;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.DTOs;

public class PolicyRequestDto
{
    public string? PolicyNumber { get; set; }

    [Range(0.0001, double.MaxValue, ErrorMessage = "Coverage amount must be greater than 0")]
    public double CoverageAmount { get; set; }

    [Range(0.0001, double.MaxValue, ErrorMessage = "Premium amount must be greater than 0")]
    public double PremiumAmount { get; set; }

    [Required(ErrorMessage = "Start date is required")]
    public DateOnly StartDate { get; set; }

    [Required(ErrorMessage = "End date is required")]
    public DateOnly EndDate { get; set; }

    [Required(ErrorMessage = "Insurance Application ID is required")]
    public long ApplicationId { get; set; }
}

public class PolicyResponseDto
{
    public long PolicyId { get; set; }
    public string PolicyNumber { get; set; } = string.Empty;
    public double CoverageAmount { get; set; }
    public double PremiumAmount { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public PolicyStatus Status { get; set; }

    public long? ApplicationId { get; set; }
    public ApplicationStatus? ApplicationStatus { get; set; }

    public long? FarmerId { get; set; }
    public string? FarmerName { get; set; }

    public long? CropId { get; set; }
    public string? CropName { get; set; }
}
