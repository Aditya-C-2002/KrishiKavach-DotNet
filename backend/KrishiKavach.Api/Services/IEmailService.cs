namespace KrishiKavach.Api.Services;

public interface IEmailService
{
    Task SendOtpEmailAsync(string toEmail, string otp);
    Task SendResetPasswordEmailAsync(string toEmail, string username, string resetToken);
}
