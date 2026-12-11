using KrishiKavach.Api.Helpers;

namespace KrishiKavach.Api.Services;

public class LocalFileStorageService : IFileStorageService
{
    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".jpg", ".jpeg", ".png", ".pdf", ".webp"
    };

    private const long MaxFileBytes = 10 * 1024 * 1024; // 10 MB
    private readonly string _uploadRoot;

    public LocalFileStorageService(IWebHostEnvironment env)
    {
        _uploadRoot = Path.Combine(env.ContentRootPath, "uploads");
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
}
