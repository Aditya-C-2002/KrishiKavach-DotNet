using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.Services;

public interface IDocumentAccessService
{
    Task<bool> CanAccessDocumentAsync(long userId, UserRole role, string fileName);
}
