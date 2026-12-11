using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KrishiKavach.Api.Models;

public enum PolicyStatus
{
    ACTIVE,
    EXPIRED,
    CANCELLED
}

[Table("policies")]
public class Policy : BaseEntity
{
    [Key]
    [Column("policy_id")]
    public long PolicyId { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("policy_number")]
    public string PolicyNumber { get; set; } = string.Empty;

    [Column("application_id")]
    public long? ApplicationId { get; set; }

    [ForeignKey(nameof(ApplicationId))]
    public InsuranceApplication? Application { get; set; }

    [Column("start_date", TypeName = "date")]
    public DateTime StartDate { get; set; }

    [Column("end_date", TypeName = "date")]
    public DateTime EndDate { get; set; }

    [Column("coverage_amount")]
    public double CoverageAmount { get; set; }

    [Column("premium_amount")]
    public double PremiumAmount { get; set; }

    [Required]
    [Column("status")]
    public PolicyStatus Status { get; set; }
}
