namespace KrishiKavach.Api.Services;

public interface IFileStorageService
{
    Task<string> StoreFileAsync(IFormFile file);
}
