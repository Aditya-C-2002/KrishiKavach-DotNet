using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KrishiKavach.Api.Models;

public enum CropType
{
    KHARIF,
    RABI,
    COMMERCIAL
}

public enum Season
{
    SUMMER,
    WINTER,
    RAINY
}

[Table("crops")]
public class Crop : BaseEntity
{
    [Key]
    [Column("crop_id")]
    public long CropId { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("crop_name")]
    public string CropName { get; set; } = string.Empty;

    [Required]
    [Column("crop_type")]
    public CropType CropType { get; set; }

    [Column("survey_number")]
    public long SurveyNumber { get; set; }

    [Required]
    [Column("season")]
    public Season Season { get; set; }

    [Column("area_cultivated")]
    public double AreaCultivated { get; set; }

    [Column("farmer_id")]
    public long FarmerId { get; set; }

    [ForeignKey(nameof(FarmerId))]
    public Farmer Farmer { get; set; } = null!;
}
