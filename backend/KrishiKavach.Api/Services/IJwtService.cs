using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.Services;

public interface IJwtService
{
    long ExpirationMillis { get; }
    string GenerateToken(User user);
}
