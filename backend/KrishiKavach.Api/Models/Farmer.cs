using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KrishiKavach.Api.Models;

public enum Gender
{
    MALE,
    FEMALE,
    OTHER
}

[Table("farmers")]
public class Farmer : BaseEntity
{
    [Key]
    [Column("farmer_id")]
    public long FarmerId { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("full_name")]
    public string FullName { get; set; } = string.Empty;

    [Column("phone_number")]
    public long PhoneNo { get; set; }

    [Column("aadhar_number")]
    public long? AadharNo { get; set; }

    [MaxLength(255)]
    [Column("village")]
    public string? Village { get; set; }

    [MaxLength(255)]
    [Column("district")]
    public string? District { get; set; }

    [MaxLength(255)]
    [Column("state")]
    public string? State { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("account_number")]
    public string BankAccountNo { get; set; } = string.Empty;

    [Required]
    [MaxLength(11)]
    [Column("ifsc_code")]
    public string Ifsc { get; set; } = string.Empty;

    [MaxLength(255)]
    [Column("pincode")]
    public string? Pincode { get; set; }

    [Column("land_area")]
    public double? LandArea { get; set; }

    [Column("gender")]
    public Gender? Gender { get; set; }

    [Column("user_id")]
    public long UserId { get; set; }

    [ForeignKey(nameof(UserId))]
    public User User { get; set; } = null!;
}
