using System.ComponentModel.DataAnnotations;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.DTOs;

public class InspectorRequestDto
{
    [Required(ErrorMessage = "Inspector name is required")]
    public string FullName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Phone number is required")]
    public long PhoneNumber { get; set; }

    [Required(ErrorMessage = "District is required")]
    public string District { get; set; } = string.Empty;

    [Required(ErrorMessage = "State is required")]
    public string State { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email is required")]
    [EmailAddress(ErrorMessage = "Invalid email")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Username is required")]
    public string Username { get; set; } = string.Empty;

    public string? Password { get; set; }
}

public class InspectorResponseDto
{
    public long InspectorId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public long? PhoneNumber { get; set; }
    public string? District { get; set; }
    public string? State { get; set; }
    public long? UserId { get; set; }
    public string? Email { get; set; }
    public string? Username { get; set; }
    public UserRole Role { get; set; } = UserRole.INSPECTOR;
    public bool Deleted { get; set; }
}
