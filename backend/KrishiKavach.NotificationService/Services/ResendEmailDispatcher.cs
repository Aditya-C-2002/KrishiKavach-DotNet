using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using KrishiKavach.NotificationService.DTOs;
using KrishiKavach.NotificationService.Helpers;
using Microsoft.Extensions.Options;

namespace KrishiKavach.NotificationService.Services;

/// <summary>
/// Dispatches emails over HTTPS via Resend API when Email:ResendApiKey is configured;
/// otherwise logs formatted emails locally for zero-config development.
/// </summary>
public class ResendEmailDispatcher : IEmailDispatcher
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly EmailSettings _emailSettings;
    private readonly ILogger<ResendEmailDispatcher> _logger;

    public ResendEmailDispatcher(
        IHttpClientFactory httpClientFactory,
        IOptions<EmailSettings> emailOptions,
        ILogger<ResendEmailDispatcher> logger)
    {
        _httpClientFactory = httpClientFactory;
        _emailSettings = emailOptions.Value;
        _logger = logger;
    }

    public async Task<NotificationResultDto> SendAsync(string toEmail, string subject, string textBody)
    {
        var hasApiKey = !string.IsNullOrWhiteSpace(_emailSettings.ResendApiKey)
                        && _emailSettings.ResendApiKey != "SET_VIA_USER_SECRETS";

        if (!hasApiKey)
        {
            _logger.LogInformation(
                "[NOTIFICATION SERVICE - DEV CONSOLE]\nTo: {To}\nSubject: {Subject}\n{Body}",
                toEmail,
                subject,
                textBody);

            return new NotificationResultDto
            {
                Status = "Logged (Dev Mode)",
                Provider = "Console",
                Recipient = toEmail,
                SentAtUtc = DateTime.UtcNow
            };
        }

        var client = _httpClientFactory.CreateClient();
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", _emailSettings.ResendApiKey);

        var payload = new
        {
            from = _emailSettings.FromAddress,
            to = new[] { toEmail },
            subject,
            text = textBody
        };

        using var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
        using var response = await client.PostAsync("https://api.resend.com/emails", content);
        var responseBody = await response.Content.ReadAsStringAsync();

        if (!response.IsSuccessStatusCode)
        {
            _logger.LogError("Resend API error ({StatusCode}): {Body}", (int)response.StatusCode, responseBody);
            throw new InvalidOperationException($"Email delivery failed ({(int)response.StatusCode}).");
        }

        _logger.LogInformation("Email sent via Resend HTTPS API to {To}", toEmail);

        return new NotificationResultDto
        {
            Status = "Sent",
            Provider = "Resend",
            Recipient = toEmail,
            SentAtUtc = DateTime.UtcNow
        };
    }
}
