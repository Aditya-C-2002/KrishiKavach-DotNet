using System.ComponentModel.DataAnnotations;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.DTOs;

public class InsurancePlanRequestDto
{
    [Required(ErrorMessage = "Plan name is required")]
    public string PlanName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Season is required")]
    public Season Season { get; set; }

    [Required(ErrorMessage = "Crop type is required")]
    public CropType CropType { get; set; }

    [Range(0.0001, double.MaxValue, ErrorMessage = "Coverage per hectare must be greater than 0")]
    public double CoveragePerHectare { get; set; }

    [Range(0.0001, double.MaxValue, ErrorMessage = "Premium rate must be greater than 0")]
    public double PremiumRate { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Validity days must be at least 1")]
    public int ValidityDays { get; set; }

    [MaxLength(1000)]
    public string? Description { get; set; }

    [Required(ErrorMessage = "Insurer ID is required")]
    public long InsurerId { get; set; }
}

public class InsurancePlanResponseDto
{
    public long PlanId { get; set; }
    public string PlanName { get; set; } = string.Empty;
    public Season Season { get; set; }
    public CropType CropType { get; set; }
    public double CoveragePerHectare { get; set; }
    public double PremiumRate { get; set; }
    public int ValidityDays { get; set; }
    public string? Description { get; set; }
    public PlanStatus Status { get; set; }
    public long InsurerId { get; set; }
    public string InsurerName { get; set; } = string.Empty;
}
