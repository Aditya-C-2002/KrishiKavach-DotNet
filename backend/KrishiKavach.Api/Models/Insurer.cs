using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KrishiKavach.Api.Models;

[Table("insurers")]
public class Insurer : BaseEntity
{
    [Key]
    [Column("insurer_id")]
    public long InsurerId { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("company_name")]
    public string CompanyName { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [Column("contact_person")]
    public string ContactPerson { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [Column("phone_number")]
    public string PhoneNumber { get; set; } = string.Empty;

    [Column("user_id")]
    public long UserId { get; set; }

    [ForeignKey(nameof(UserId))]
    public User User { get; set; } = null!;
}
