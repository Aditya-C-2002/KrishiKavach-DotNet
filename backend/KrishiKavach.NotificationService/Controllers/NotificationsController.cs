using KrishiKavach.NotificationService.DTOs;
using KrishiKavach.NotificationService.Helpers;
using KrishiKavach.NotificationService.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace KrishiKavach.NotificationService.Controllers;

[ApiController]
[Route("api/notifications")]
public class NotificationsController : ControllerBase
{
    private readonly IEmailDispatcher _dispatcher;
    private readonly FrontendSettings _frontend;

    public NotificationsController(IEmailDispatcher dispatcher, IOptions<FrontendSettings> frontendOptions)
    {
        _dispatcher = dispatcher;
        _frontend = frontendOptions.Value;
    }

    [HttpPost("otp")]
    public async Task<ActionResult<NotificationResultDto>> SendOtp([FromBody] SendOtpNotificationRequest request)
    {
        var body = $"Your KrishiKavach email verification OTP is: {request.Otp}\n\nThis OTP is valid for 5 minutes.\nPlease do not share this code with anyone.";
        var result = await _dispatcher.SendAsync(request.ToEmail, "KrishiKavach - Email Verification OTP", body);
        return Ok(result);
    }

    [HttpPost("reset-password")]
    public async Task<ActionResult<NotificationResultDto>> SendResetPassword([FromBody] SendResetPasswordNotificationRequest request)
    {
        var baseUrl = _frontend.BaseUrl.TrimEnd('/');
        var resetLink = $"{baseUrl}/reset-password?token={request.ResetToken}";
        var body = $"Hello {request.Username},\n\nWe received a request to reset your KrishiKavach password.\n\nReset Link: {resetLink}\nReset Token: {request.ResetToken}\n\nThis link expires in 15 minutes.";
        var result = await _dispatcher.SendAsync(request.ToEmail, "KrishiKavach - Password Reset Request", body);
        return Ok(result);
    }

    [HttpPost("email")]
    public async Task<ActionResult<NotificationResultDto>> SendEmail([FromBody] SendEmailNotificationRequest request)
    {
        var result = await _dispatcher.SendAsync(request.ToEmail, request.Subject, request.Body);
        return Ok(result);
    }
}
