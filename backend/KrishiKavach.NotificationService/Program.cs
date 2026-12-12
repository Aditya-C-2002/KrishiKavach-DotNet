using KrishiKavach.NotificationService.Helpers;
using KrishiKavach.NotificationService.Middleware;
using KrishiKavach.NotificationService.Services;

var builder = WebApplication.CreateBuilder(args);

var renderPort = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(renderPort))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{renderPort}");
}

builder.Services.AddControllers();
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer<ApiKeySecuritySchemeTransformer>();
});

builder.Services.Configure<InternalAuthSettings>(builder.Configuration.GetSection(InternalAuthSettings.SectionName));
builder.Services.Configure<EmailSettings>(builder.Configuration.GetSection(EmailSettings.SectionName));
builder.Services.Configure<FrontendSettings>(builder.Configuration.GetSection(FrontendSettings.SectionName));

builder.Services.AddHttpClient();
builder.Services.AddScoped<IEmailDispatcher, ResendEmailDispatcher>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", "KrishiKavach NotificationService v1");
    });
}

app.UseHttpsRedirection();
app.UseMiddleware<InternalApiKeyMiddleware>();
app.MapControllers();

app.Run();
