namespace KrishiKavach.Api.Helpers;

public class NotificationServiceSettings
{
    public const string SectionName = "NotificationService";

    public string BaseUrl { get; set; } = "https://localhost:7055";
    public string ApiKey { get; set; } = string.Empty;
}
