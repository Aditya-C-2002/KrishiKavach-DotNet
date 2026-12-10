namespace KrishiKavach.Api.Services;

/// <summary>
/// Logs OTP and password reset messages during local development.
/// We will wire an HTTPS email API here during deployment (since Render free tier blocks SMTP ports).
/// </summary>
public class EmailService : IEmailService
{
    private readonly ILogger<EmailService> _logger;

    public EmailService(ILogger<EmailService> logger)
    {
        _logger = logger;
    }

    public Task SendOtpEmailAsync(string toEmail, string otp)
    {
        _logger.LogInformation(
            "[DEV EMAIL] OTP for {Email}: {Otp} (valid for 5 minutes)",
            toEmail,
            otp);

        return Task.CompletedTask;
    }

    public Task SendResetPasswordEmailAsync(string toEmail, string username, string resetToken)
    {
        var resetLink = $"http://localhost:5173/reset-password?token={resetToken}";
        _logger.LogInformation(
            "[DEV EMAIL] Password reset for {Username} ({Email}) -> Token: {Token} | Link: {ResetLink}",
            username,
            toEmail,
            resetToken,
            resetLink);

        return Task.CompletedTask;
    }
}
