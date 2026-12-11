using System.Text;
using System.Text.Json;
using KrishiKavach.Api.Helpers;
using Microsoft.Extensions.Options;

namespace KrishiKavach.Api.Services;

/// <summary>
/// Delegates OTP and password-reset emails to the KrishiKavach.NotificationService microservice over HTTP,
/// falling back to local console logging if the microservice is offline during local development.
/// </summary>
public class EmailService : IEmailService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly NotificationServiceSettings _settings;
    private readonly ILogger<EmailService> _logger;

    public EmailService(
        IHttpClientFactory httpClientFactory,
        IOptions<NotificationServiceSettings> settings,
        ILogger<EmailService> logger)
    {
        _httpClientFactory = httpClientFactory;
        _settings = settings.Value;
        _logger = logger;
    }

    public async Task SendOtpEmailAsync(string toEmail, string otp)
    {
        var sent = await TryPostAsync("/api/notifications/otp", new { toEmail, otp });
        if (!sent)
        {
            _logger.LogInformation(
                "[DEV EMAIL FALLBACK] OTP for {Email}: {Otp} (valid for 5 minutes)",
                toEmail,
                otp);
        }
    }

    public async Task SendResetPasswordEmailAsync(string toEmail, string username, string resetToken)
    {
        var sent = await TryPostAsync("/api/notifications/reset-password", new { toEmail, username, resetToken });
        if (!sent)
        {
            var resetLink = $"http://localhost:5173/reset-password?token={resetToken}";
            _logger.LogInformation(
                "[DEV EMAIL FALLBACK] Password reset for {Username} ({Email}) -> Token: {Token} | Link: {ResetLink}",
                username,
                toEmail,
                resetToken,
                resetLink);
        }
    }

    private async Task<bool> TryPostAsync(string relativePath, object payload)
    {
        if (string.IsNullOrWhiteSpace(_settings.BaseUrl))
        {
            return false;
        }

        try
        {
            var client = _httpClientFactory.CreateClient();
            client.BaseAddress = new Uri(_settings.BaseUrl.TrimEnd('/'));
            client.Timeout = TimeSpan.FromSeconds(5);

            using var request = new HttpRequestMessage(HttpMethod.Post, relativePath);
            if (!string.IsNullOrWhiteSpace(_settings.ApiKey) && _settings.ApiKey != "SET_VIA_USER_SECRETS")
            {
                request.Headers.Add("X-Internal-Key", _settings.ApiKey);
            }

            request.Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
            using var response = await client.SendAsync(request);

            if (response.IsSuccessStatusCode)
            {
                _logger.LogInformation("Dispatched notification via NotificationService ({Path})", relativePath);
                return true;
            }

            _logger.LogWarning(
                "NotificationService returned {StatusCode} for {Path}; using fallback log.",
                (int)response.StatusCode,
                relativePath);
            return false;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "NotificationService unreachable for {Path}; using fallback log.", relativePath);
            return false;
        }
    }
}
