using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace KrishiKavach.NotificationService.Helpers;

public class InternalAuthSettings
{
    public const string SectionName = "InternalAuth";
    public string ApiKey { get; set; } = string.Empty;
}

public class EmailSettings
{
    public const string SectionName = "Email";
    public string ResendApiKey { get; set; } = string.Empty;
    public string FromAddress { get; set; } = "KrishiKavach <onboarding@resend.dev>";
}

public class FrontendSettings
{
    public const string SectionName = "Frontend";
    public string BaseUrl { get; set; } = "http://localhost:5173";
}

internal sealed class ApiKeySecuritySchemeTransformer : IOpenApiDocumentTransformer
{
    public Task TransformAsync(OpenApiDocument document, OpenApiDocumentTransformerContext context, CancellationToken cancellationToken)
    {
        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
        document.Components.SecuritySchemes["InternalApiKey"] = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.ApiKey,
            Name = "X-Internal-Key",
            In = ParameterLocation.Header,
            Description = "Internal service API key shared with KrishiKavach.Api."
        };

        document.Security ??= [];
        document.Security.Add(new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("InternalApiKey", document)] = []
        });

        return Task.CompletedTask;
    }
}
