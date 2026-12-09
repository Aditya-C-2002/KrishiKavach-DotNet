using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KrishiKavach.Api.Models;

public enum UserRole
{
    ADMIN,
    FARMER,
    INSPECTOR,
    INSURER
}

[Table("users")]
public class User
{
    [Key]
    [Column("user_id")]
    public long UserId { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("username")]
    public string Username { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [Column("email")]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [Column("password")]
    public string Password { get; set; } = string.Empty;

    [Required]
    [Column("role")]
    public UserRole Role { get; set; }

    [Column("enabled")]
    public bool Enabled { get; set; }

    [Column("email_verified")]
    public bool EmailVerified { get; set; }

    [Column("deleted")]
    public bool Deleted { get; set; }

    [MaxLength(255)]
    [Column("otp")]
    public string? Otp { get; set; }

    [Column("otp_expiry")]
    public DateTime? OtpExpiry { get; set; }

    [MaxLength(255)]
    [Column("reset_token")]
    public string? ResetToken { get; set; }

    [Column("token_expiry")]
    public DateTime? TokenExpiry { get; set; }

    [Column("created_at")]
    public DateTime? CreatedAt { get; set; }

    [Column("updated_at")]
    public DateTime? UpdatedAt { get; set; }
}