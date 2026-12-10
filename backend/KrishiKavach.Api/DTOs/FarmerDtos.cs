using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace KrishiKavach.Api.DTOs;

public class FarmerRequestDto
{
    [Required(ErrorMessage = "Full name is required")]
    [JsonPropertyName("fName")]
    public string FName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Phone number is required")]
    public long PhoneNo { get; set; }

    public long? AadharNo { get; set; }

    [EmailAddress(ErrorMessage = "Invalid email")]
    public string? Email { get; set; }

    [Required(ErrorMessage = "Village is required")]
    public string Village { get; set; } = string.Empty;

    [Required(ErrorMessage = "District is required")]
    public string District { get; set; } = string.Empty;

    [Required(ErrorMessage = "State is required")]
    public string State { get; set; } = string.Empty;

    [Required(ErrorMessage = "Bank account number is required")]
    public string BankAccountNo { get; set; } = string.Empty;

    [Required(ErrorMessage = "IFSC code is required")]
    [StringLength(11, ErrorMessage = "IFSC code cannot exceed 11 characters")]
    public string Ifsc { get; set; } = string.Empty;

    public long? UserId { get; set; }
}

public class FarmerResponseDto
{
    public long FarmerId { get; set; }

    [JsonPropertyName("fName")]
    public string FName { get; set; } = string.Empty;

    public long? PhoneNo { get; set; }
    public long? AadharNo { get; set; }
    public string? Email { get; set; }
    public string? Village { get; set; }
    public string? District { get; set; }
    public string? State { get; set; }
    public string? BankAccountNo { get; set; }
    public string? Ifsc { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? Username { get; set; }
    public long? UserId { get; set; }
    public bool Deleted { get; set; }
}
