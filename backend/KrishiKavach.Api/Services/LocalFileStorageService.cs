using KrishiKavach.Api.Helpers;
using Microsoft.AspNetCore.StaticFiles;

namespace KrishiKavach.Api.Services;

public class LocalFileStorageService : IFileStorageService
{
    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".jpg", ".jpeg", ".png", ".pdf", ".webp"
    };

    private static readonly FileExtensionContentTypeProvider ContentTypeProvider = new();
    private const long MaxFileBytes = 10 * 1024 * 1024; // 10 MB
    private readonly string _uploadRoot;

    public LocalFileStorageService(IWebHostEnvironment env)
    {
        _uploadRoot = Path.GetFullPath(Path.Combine(env.ContentRootPath, "uploads"));
        Directory.CreateDirectory(_uploadRoot);
    }

    public async Task<string> StoreFileAsync(IFormFile file)
    {
        if (file.Length == 0)
        {
            throw new BadRequestException("Uploaded file cannot be empty.");
        }

        if (file.Length > MaxFileBytes)
        {
            throw new BadRequestException("Uploaded file exceeds the 10 MB limit.");
        }

        var ext = Path.GetExtension(file.FileName);
        if (string.IsNullOrWhiteSpace(ext) || !AllowedExtensions.Contains(ext))
        {
            throw new BadRequestException("Unsupported file type. Allowed: .jpg, .jpeg, .png, .webp, .pdf.");
        }

        var storedFileName = $"{Guid.NewGuid():N}{ext.ToLowerInvariant()}";
        var fullPath = Path.Combine(_uploadRoot, storedFileName);

        await using var stream = new FileStream(fullPath, FileMode.Create);
        await file.CopyToAsync(stream);

        return storedFileName;
    }

    public Task<StoredFileDownload?> OpenDownloadStreamAsync(string fileName)
    {
        var safeName = Path.GetFileName(fileName);
        if (string.IsNullOrWhiteSpace(safeName) || !string.Equals(safeName, fileName, StringComparison.Ordinal))
        {
            return Task.FromResult<StoredFileDownload?>(null);
        }

        var fullPath = Path.GetFullPath(Path.Combine(_uploadRoot, safeName));
        if (!fullPath.StartsWith(_uploadRoot + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase)
            || !File.Exists(fullPath))
        {
            return Task.FromResult<StoredFileDownload?>(null);
        }

        if (!ContentTypeProvider.TryGetContentType(safeName, out var contentType))
        {
            contentType = "application/octet-stream";
        }

        Stream stream = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.Read, 4096, useAsync: true);
        return Task.FromResult<StoredFileDownload?>(new StoredFileDownload(stream, contentType, safeName));
    }
}
