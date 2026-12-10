using System.ComponentModel.DataAnnotations;

namespace KrishiKavach.Api.DTOs;

public class UpdateUserRequestDto
{
    [Required(ErrorMessage = "Username is required")]
    public string Username { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email is required")]
    [EmailAddress(ErrorMessage = "Invalid email")]
    public string Email { get; set; } = string.Empty;

    public string? FullName { get; set; }
    public long? PhoneNo { get; set; }
    public string? Village { get; set; }
    public string? District { get; set; }
    public string? State { get; set; }
}
