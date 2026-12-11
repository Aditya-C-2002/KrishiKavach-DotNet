using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KrishiKavach.Api.Models;

public enum ClaimStatus
{
    PENDING,
    UNDER_INSPECTION,
    VERIFIED,
    UNDER_REVIEW,
    PAYMENT_PROCESSING,
    SETTLED,
    REJECTED
}

[Table("claims")]
public class Claim : BaseEntity
{
    [Key]
    [Column("claim_id")]
    public long ClaimId { get; set; }

    [Column("policy_id")]
    public long PolicyId { get; set; }

    [ForeignKey(nameof(PolicyId))]
    public Policy Policy { get; set; } = null!;

    [Column("inspector_id")]
    public long? InspectorId { get; set; }

    [ForeignKey(nameof(InspectorId))]
    public Inspector? Inspector { get; set; }

    [Column("claim_date", TypeName = "date")]
    public DateTime ClaimDate { get; set; }

    [Column("damage_amount")]
    public double DamageAmount { get; set; }

    [Column("compensation_amount")]
    public double? CompensationAmount { get; set; }

    [Required]
    [Column("claim_status")]
    public ClaimStatus ClaimStatus { get; set; }

    [MaxLength(1000)]
    [Column("remark")]
    public string? Remark { get; set; }

    [MaxLength(255)]
    [Column("damage_photo")]
    public string? DamagePhotoPath { get; set; }

    [MaxLength(255)]
    [Column("claim_document")]
    public string? ClaimDocumentPath { get; set; }

    [MaxLength(255)]
    [Column("inspection_report")]
    public string? InspectionReportPath { get; set; }
}
