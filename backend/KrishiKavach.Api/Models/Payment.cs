using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KrishiKavach.Api.Models;

[Table("payments")]
public class Payment
{
    [Key]
    [Column("payment_id")]
    public long PaymentId { get; set; }

    [Column("application_id")]
    public long ApplicationId { get; set; }

    [ForeignKey(nameof(ApplicationId))]
    public InsuranceApplication Application { get; set; } = null!;

    [Required]
    [MaxLength(100)]
    [Column("razorpay_order_id")]
    public string RazorpayOrderId { get; set; } = string.Empty;

    [MaxLength(100)]
    [Column("razorpay_payment_id")]
    public string? RazorpayPaymentId { get; set; }

    [Column("amount")]
    public double Amount { get; set; }

    [Required]
    [MaxLength(10)]
    [Column("currency")]
    public string Currency { get; set; } = "INR";

    [Required]
    [MaxLength(50)]
    [Column("payment_method")]
    public string PaymentMethod { get; set; } = "RAZORPAY";

    [Required]
    [Column("payment_status")]
    public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.PENDING;

    [Column("payment_date")]
    public DateTime PaymentDate { get; set; }

    [Column("created_at")]
    public DateTime? CreatedAt { get; set; }

    [Column("updated_at")]
    public DateTime? UpdatedAt { get; set; }
}
