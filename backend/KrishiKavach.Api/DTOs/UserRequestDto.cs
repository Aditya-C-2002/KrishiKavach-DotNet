using System.ComponentModel.DataAnnotations;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.DTOs;

public class UserRequestDto
{
    [Required(ErrorMessage = "Username is required")]
    public string Username { get; set; } = string.Empty;

    [Required(ErrorMessage = "Password is required")]
    public string Password { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email is required")]
    [EmailAddress(ErrorMessage = "Invalid email")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Role is required")]
    public UserRole Role { get; set; }

    // Common Profile Fields
    public string? FullName { get; set; }
    public long? PhoneNo { get; set; }

    // Farmer Profile Fields
    public long? AadharNo { get; set; }
    public string? Village { get; set; }
    public string? District { get; set; }
    public string? State { get; set; }
    public string? BankAccountNo { get; set; }
    public string? Ifsc { get; set; }
    public string? Pincode { get; set; }
    public double? LandArea { get; set; }
    public Gender? Gender { get; set; }

    // Insurer Specific Fields
    public string? CompanyName { get; set; }
    public string? ContactPerson { get; set; }
    public string? PhoneNumber { get; set; }
}
