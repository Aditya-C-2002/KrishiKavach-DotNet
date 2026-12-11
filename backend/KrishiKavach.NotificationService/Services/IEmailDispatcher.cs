using KrishiKavach.NotificationService.DTOs;

namespace KrishiKavach.NotificationService.Services;

public interface IEmailDispatcher
{
    Task<NotificationResultDto> SendAsync(string toEmail, string subject, string textBody);
}
