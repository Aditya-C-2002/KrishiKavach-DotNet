using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.DTOs;

public class UserResponseDto
{
    public long UserId { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public bool Enabled { get; set; }
    public bool EmailVerified { get; set; }

    // Profile fields used by ProfilePage
    public string? FullName { get; set; }
    public long? PhoneNo { get; set; }
    public string? Village { get; set; }
    public string? District { get; set; }
    public string? State { get; set; }
}
