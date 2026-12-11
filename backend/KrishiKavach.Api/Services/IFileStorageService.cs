namespace KrishiKavach.Api.Services;

public interface IFileStorageService
{
    Task<string> StoreFileAsync(IFormFile file);
    (string FullPath, string ContentType)? ResolveStoredFile(string fileName);
}
