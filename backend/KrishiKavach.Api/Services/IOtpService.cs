using KrishiKavach.Api.DTOs;

namespace KrishiKavach.Api.Services;

public interface IOtpService
{
    Task SendOtpAsync(string email);
    Task VerifyOtpAsync(VerifyOtpRequestDto request);
}
