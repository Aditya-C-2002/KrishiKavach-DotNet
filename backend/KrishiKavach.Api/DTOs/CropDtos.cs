using System.ComponentModel.DataAnnotations;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.DTOs;

public class CropRequestDto
{
    [Required(ErrorMessage = "Crop name is required")]
    public string CropName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Crop type is required")]
    public CropType CropType { get; set; }

    [Required(ErrorMessage = "Survey number is required")]
    public long SurveyNumber { get; set; }

    [Required(ErrorMessage = "Season is required")]
    public Season Season { get; set; }

    [Range(0.0001, double.MaxValue, ErrorMessage = "Area cultivated must be greater than 0")]
    public double AreaCultivated { get; set; }

    [Required(ErrorMessage = "Farmer Id is required")]
    public long FarmerId { get; set; }
}

public class CropResponseDto
{
    public long CropId { get; set; }
    public string CropName { get; set; } = string.Empty;
    public CropType CropType { get; set; }
    public long SurveyNumber { get; set; }
    public Season Season { get; set; }
    public double AreaCultivated { get; set; }
    public long FarmerId { get; set; }
}
