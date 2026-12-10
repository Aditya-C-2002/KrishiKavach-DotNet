using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KrishiKavach.Api.Models;

[Table("inspectors")]
public class Inspector : BaseEntity
{
    [Key]
    [Column("inspector_id")]
    public long InspectorId { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("full_name")]
    public string FullName { get; set; } = string.Empty;

    [Column("phone_number")]
    public long PhoneNumber { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("district")]
    public string District { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [Column("state")]
    public string State { get; set; } = string.Empty;

    [Column("user_id")]
    public long UserId { get; set; }

    [ForeignKey(nameof(UserId))]
    public User User { get; set; } = null!;
}
