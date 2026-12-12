using System.Security.Claims;
using KrishiKavach.Api.Models;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("documents")]
[Authorize]
public class DocumentsController : ControllerBase
{
    private readonly IFileStorageService _fileStorage;
    private readonly IDocumentAccessService _documentAccess;

    public DocumentsController(IFileStorageService fileStorage, IDocumentAccessService documentAccess)
    {
        _fileStorage = fileStorage;
        _documentAccess = documentAccess;
    }

    [HttpGet("{fileName}")]
    public async Task<IActionResult> DownloadDocument(string fileName)
    {
        var userIdStr = User.FindFirstValue("userId") ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        var roleStr = User.FindFirstValue(ClaimTypes.Role);

        if (!long.TryParse(userIdStr, out var userId) || !Enum.TryParse<UserRole>(roleStr, out var role))
        {
            return Unauthorized();
        }

        var allowed = await _documentAccess.CanAccessDocumentAsync(userId, role, fileName);
        if (!allowed)
        {
            return Forbid();
        }

        var download = await _fileStorage.OpenDownloadStreamAsync(fileName);
        if (download is null)
        {
            return NotFound(new { message = "Document not found." });
        }

        return File(download.Content, download.ContentType, download.FileName);
    }
}
