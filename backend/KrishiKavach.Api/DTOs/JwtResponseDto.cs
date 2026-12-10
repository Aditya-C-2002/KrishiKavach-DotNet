using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.DTOs;

public class JwtResponseDto
{
    public string Token { get; set; } = string.Empty;
    public string TokenType { get; set; } = "Bearer";
    public long UserId { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public long? FarmerId { get; set; }
    public long? InsurerId { get; set; }
    public long? InspectorId { get; set; }
    public long ExpiresInMillis { get; set; }
}
