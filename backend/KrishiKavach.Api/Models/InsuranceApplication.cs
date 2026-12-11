using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KrishiKavach.Api.Models;

public enum ApplicationStatus
{
    PENDING,
    APPROVED,
    REJECTED
}

public enum PaymentStatus
{
    PENDING,
    SUCCESS,
    REFUNDED,
    FAILED
}

[Table("insurance_applications")]
public class InsuranceApplication : BaseEntity
{
    [Key]
    [Column("application_id")]
    public long ApplicationId { get; set; }

    [Column("farmer_id")]
    public long FarmerId { get; set; }

    [ForeignKey(nameof(FarmerId))]
    public Farmer Farmer { get; set; } = null!;

    [Column("crop_id")]
    public long CropId { get; set; }

    [ForeignKey(nameof(CropId))]
    public Crop Crop { get; set; } = null!;

    [Column("plan_id")]
    public long PlanId { get; set; }

    [ForeignKey(nameof(PlanId))]
    public InsurancePlan InsurancePlan { get; set; } = null!;

    [Column("insurer_id")]
    public long InsurerId { get; set; }

    [ForeignKey(nameof(InsurerId))]
    public Insurer Insurer { get; set; } = null!;

    [Column("coverage_amount")]
    public double CoverageAmount { get; set; }

    [Column("premium_rate")]
    public double PremiumRate { get; set; }

    [Column("premium_amount")]
    public double PremiumAmount { get; set; }

    [Required]
    [Column("application_status")]
    public ApplicationStatus ApplicationStatus { get; set; }

    [Required]
    [Column("payment_status")]
    public PaymentStatus PaymentStatus { get; set; }

    [Column("application_date", TypeName = "date")]
    public DateTime ApplicationDate { get; set; }

    [MaxLength(255)]
    [Column("aadhaar_document")]
    public string? AadhaarDocumentPath { get; set; }

    [MaxLength(255)]
    [Column("land_document")]
    public string? LandDocumentPath { get; set; }

    [MaxLength(255)]
    [Column("crop_photo")]
    public string? CropPhotoPath { get; set; }
}
