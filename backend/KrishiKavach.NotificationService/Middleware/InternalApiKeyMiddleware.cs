using System.Security.Cryptography;
using System.Text;
using KrishiKavach.NotificationService.Helpers;
using Microsoft.Extensions.Options;

namespace KrishiKavach.NotificationService.Middleware;

/// <summary>
/// Validates the X-Internal-Key header on /api/notifications endpoints so only KrishiKavach.Api can trigger emails.
/// </summary>
public class InternalApiKeyMiddleware
{
    private const string HeaderName = "X-Internal-Key";
    private readonly RequestDelegate _next;
    private readonly InternalAuthSettings _authSettings;
    private readonly IHostEnvironment _env;

    public InternalApiKeyMiddleware(
        RequestDelegate next,
        IOptions<InternalAuthSettings> authOptions,
        IHostEnvironment env)
    {
        _next = next;
        _authSettings = authOptions.Value;
        _env = env;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        if (!context.Request.Path.StartsWithSegments("/api/notifications", StringComparison.OrdinalIgnoreCase))
        {
            await _next(context);
            return;
        }

        var configuredKey = _authSettings.ApiKey;
        var hasRealKey = !string.IsNullOrWhiteSpace(configuredKey)
                         && configuredKey != "SET_VIA_USER_SECRETS";

        if (!hasRealKey)
        {
            if (_env.IsDevelopment())
            {
                await _next(context);
                return;
            }

            context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
            await context.Response.WriteAsJsonAsync(new { message = "InternalAuth:ApiKey is not configured." });
            return;
        }

        if (!context.Request.Headers.TryGetValue(HeaderName, out var providedKey))
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            await context.Response.WriteAsJsonAsync(new { message = "Missing X-Internal-Key header." });
            return;
        }

        var expectedBytes = Encoding.UTF8.GetBytes(configuredKey);
        var actualBytes = Encoding.UTF8.GetBytes(providedKey.ToString());

        if (expectedBytes.Length != actualBytes.Length
            || !CryptographicOperations.FixedTimeEquals(expectedBytes, actualBytes))
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            await context.Response.WriteAsJsonAsync(new { message = "Invalid X-Internal-Key." });
            return;
        }

        await _next(context);
    }
}
