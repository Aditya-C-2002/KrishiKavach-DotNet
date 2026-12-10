using KrishiKavach.Api.DTOs;

namespace KrishiKavach.Api.Services;

public interface IAuthService
{
    Task<JwtResponseDto> LoginAsync(LoginRequestDto request);
}
