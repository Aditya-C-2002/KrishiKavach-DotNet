using KrishiKavach.Api.Data;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

/// <summary>
/// Enforces document ownership checks so Aadhaar, land records, and claim evidence
/// can only be downloaded by authorized participants.
/// </summary>
public class DocumentAccessService : IDocumentAccessService
{
    private readonly AppDbContext _db;

    public DocumentAccessService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<bool> CanAccessDocumentAsync(long userId, UserRole role, string fileName)
    {
        if (role == UserRole.ADMIN)
        {
            return true;
        }

        var safeName = Path.GetFileName(fileName);
        if (string.IsNullOrWhiteSpace(safeName))
        {
            return false;
        }

        var matchingApp = await _db.InsuranceApplications
            .AsNoTracking()
            .Where(a => !a.Deleted &&
                (a.AadhaarDocumentPath == safeName
                 || a.LandDocumentPath == safeName
                 || a.CropPhotoPath == safeName))
            .Select(a => new
            {
                FarmerUserId = a.Farmer.UserId,
                InsurerUserId = a.Insurer.UserId
            })
            .FirstOrDefaultAsync();

        if (matchingApp is not null)
        {
            return role switch
            {
                UserRole.FARMER => matchingApp.FarmerUserId == userId,
                UserRole.INSURER => matchingApp.InsurerUserId == userId,
                _ => false
            };
        }

        var matchingClaim = await _db.Claims
            .AsNoTracking()
            .Where(c => !c.Deleted &&
                (c.DamagePhotoPath == safeName
                 || c.ClaimDocumentPath == safeName
                 || c.InspectionReportPath == safeName))
            .Select(c => new
            {
                FarmerUserId = c.Policy.Application != null ? (long?)c.Policy.Application.Farmer.UserId : null,
                InsurerUserId = c.Policy.Application != null ? (long?)c.Policy.Application.Insurer.UserId : null,
                InspectorUserId = c.Inspector != null ? (long?)c.Inspector.UserId : null
            })
            .FirstOrDefaultAsync();

        if (matchingClaim is not null)
        {
            return role switch
            {
                UserRole.FARMER => matchingClaim.FarmerUserId == userId,
                UserRole.INSURER => matchingClaim.InsurerUserId == userId,
                UserRole.INSPECTOR => matchingClaim.InspectorUserId == userId,
                _ => false
            };
        }

        return false;
    }
}
