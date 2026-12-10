namespace KrishiKavach.Api.Helpers;

/// <summary>
/// Configuration options bound from the "Jwt" section (secret Key comes from User Secrets or environment variables).
/// </summary>
public class JwtSettings
{
    public const string SectionName = "Jwt";

    public string Key { get; set; } = string.Empty;
    public string Issuer { get; set; } = "KrishiKavach.Api";
    public string Audience { get; set; } = "KrishiKavach.Frontend";
    public int ExpirationMinutes { get; set; } = 60;
}
