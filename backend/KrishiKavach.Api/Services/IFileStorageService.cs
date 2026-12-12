namespace KrishiKavach.Api.Services;

public sealed record StoredFileDownload(Stream Content, string ContentType, string FileName);

public interface IFileStorageService
{
    Task<string> StoreFileAsync(IFormFile file);
    Task<StoredFileDownload?> OpenDownloadStreamAsync(string fileName);
}
