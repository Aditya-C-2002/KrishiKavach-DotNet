using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KrishiKavach.Api.Models;

public enum PlanStatus
{
    PENDING,
    ACTIVE,
    INACTIVE,
    REJECTED
}

[Table("insurance_plans")]
public class InsurancePlan : BaseEntity
{
    [Key]
    [Column("plan_id")]
    public long PlanId { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("plan_name")]
    public string PlanName { get; set; } = string.Empty;

    [Required]
    [Column("season")]
    public Season Season { get; set; }

    [Required]
    [Column("crop_type")]
    public CropType CropType { get; set; }

    [Column("coverage_per_hectare")]
    public double CoveragePerHectare { get; set; }

    [Column("premium_rate")]
    public double PremiumRate { get; set; }

    [Column("validity_days")]
    public int ValidityDays { get; set; }

    [MaxLength(1000)]
    [Column("description")]
    public string? Description { get; set; }

    [Required]
    [Column("status")]
    public PlanStatus Status { get; set; }

    [Column("insurer_id")]
    public long InsurerId { get; set; }

    [ForeignKey(nameof(InsurerId))]
    public Insurer Insurer { get; set; } = null!;
}
