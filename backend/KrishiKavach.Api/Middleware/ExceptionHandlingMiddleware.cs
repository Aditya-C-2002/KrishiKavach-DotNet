using System.Net;
using System.Text.Json;
using KrishiKavach.Api.Helpers;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Middleware;

/// <summary>
/// Catches unhandled exceptions and returns a consistent JSON error payload (replacing Spring's GlobalExceptionHandler).
/// </summary>
public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var (statusCode, errorTitle, message) = exception switch
        {
            ResourceNotFoundException => (HttpStatusCode.NotFound, "Not Found", exception.Message),
            BadRequestException => (HttpStatusCode.BadRequest, "Bad Request", exception.Message),
            ConflictException => (HttpStatusCode.Conflict, "Conflict", exception.Message),
            DbUpdateException => (HttpStatusCode.Conflict, "Conflict", "Request violates a database constraint (duplicate or invalid reference)."),
            UnauthorizedException => (HttpStatusCode.Unauthorized, "Unauthorized", exception.Message),
            _ => (HttpStatusCode.InternalServerError, "Internal Server Error", "An unexpected error occurred.")
        };

        if (statusCode == HttpStatusCode.InternalServerError)
        {
            _logger.LogError(exception, "Unhandled exception on {Method} {Path}", context.Request.Method, context.Request.Path);
        }
        else
        {
            _logger.LogWarning("Request failed with {StatusCode} on {Path}: {Message}", (int)statusCode, context.Request.Path, message);
        }

        context.Response.StatusCode = (int)statusCode;
        context.Response.ContentType = "application/json";

        var payload = new
        {
            timestamp = DateTime.UtcNow,
            status = (int)statusCode,
            error = errorTitle,
            message,
            path = context.Request.Path.Value
        };

        await context.Response.WriteAsync(JsonSerializer.Serialize(payload));
    }
}
