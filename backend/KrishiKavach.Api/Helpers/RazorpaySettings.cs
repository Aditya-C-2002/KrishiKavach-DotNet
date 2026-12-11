namespace KrishiKavach.Api.Helpers;

/// <summary>
/// Razorpay API credentials bound from User Secrets locally or environment variables in production.
/// </summary>
public class RazorpaySettings
{
    public const string SectionName = "Razorpay";

    public string KeyId { get; set; } = string.Empty;
    public string KeySecret { get; set; } = string.Empty;
}
