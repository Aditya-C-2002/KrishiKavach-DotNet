using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

public class InsurerService : IInsurerService
{
    private readonly AppDbContext _db;

    public InsurerService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<InsurerResponseDto> AddNewInsurerAsync(InsurerRequestDto request)
    {
        if (await _db.Insurers.AnyAsync(i => i.CompanyName.ToLower() == request.CompanyName.Trim().ToLower() && !i.Deleted))
        {
            throw new ConflictException("Company name already exists.");
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == request.UserId && !u.Deleted)
            ?? throw new ResourceNotFoundException($"User not found with id : {request.UserId}");

        if (await _db.Insurers.AnyAsync(i => i.UserId == user.UserId && !i.Deleted))
        {
            throw new ConflictException("This user is already associated with an insurer.");
        }

        var insurer = new Insurer
        {
            CompanyName = request.CompanyName.Trim(),
            ContactPerson = request.ContactPerson.Trim(),
            PhoneNumber = request.PhoneNumber.Trim(),
            UserId = user.UserId,
            Deleted = false
        };

        _db.Insurers.Add(insurer);
        await _db.SaveChangesAsync();

        insurer.User = user;
        return MapToDto(insurer);
    }

    public async Task<InsurerResponseDto> GetInsurerByIdAsync(long insurerId)
    {
        var insurer = await _db.Insurers
            .AsNoTracking()
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.InsurerId == insurerId && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Insurer not found with id : {insurerId}");

        return MapToDto(insurer);
    }

    public async Task<InsurerResponseDto> GetInsurerByUsernameAsync(string username)
    {
        var insurer = await _db.Insurers
            .AsNoTracking()
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.User.Username == username && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Insurer not found for username : {username}");

        return MapToDto(insurer);
    }

    public async Task<InsurerResponseDto> GetInsurerByUserIdAsync(long userId)
    {
        var insurer = await _db.Insurers
            .AsNoTracking()
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.UserId == userId && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Insurer not found for user id : {userId}");

        return MapToDto(insurer);
    }

    public async Task<List<InsurerResponseDto>> GetAllInsurersAsync()
    {
        var insurers = await _db.Insurers
            .AsNoTracking()
            .Include(i => i.User)
            .OrderBy(i => i.InsurerId)
            .ToListAsync();

        var dtos = insurers.Select(MapToDto).ToList();
        var existingUserIds = dtos.Where(d => d.UserId.HasValue).Select(d => d.UserId!.Value).ToHashSet();

        var fallbackUsers = await _db.Users
            .AsNoTracking()
            .Where(u => u.Role == UserRole.INSURER && !u.Deleted && !existingUserIds.Contains(u.UserId))
            .ToListAsync();

        foreach (var u in fallbackUsers)
        {
            dtos.Add(new InsurerResponseDto
            {
                InsurerId = u.UserId,
                UserId = u.UserId,
                CompanyName = u.Username,
                Username = u.Username,
                Email = u.Email,
                Deleted = !u.Enabled
            });
        }

        return dtos;
    }

    public async Task<InsurerResponseDto> UpdateInsurerAsync(long insurerId, InsurerRequestDto request)
    {
        var insurer = await _db.Insurers
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.InsurerId == insurerId && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Insurer not found with id : {insurerId}");

        var trimmedCompany = request.CompanyName.Trim();
        if (!string.Equals(insurer.CompanyName, trimmedCompany, StringComparison.OrdinalIgnoreCase)
            && await _db.Insurers.AnyAsync(i => i.CompanyName.ToLower() == trimmedCompany.ToLower() && !i.Deleted))
        {
            throw new ConflictException("Company name already exists.");
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == request.UserId && !u.Deleted)
            ?? throw new ResourceNotFoundException($"User not found with id : {request.UserId}");

        if (await _db.Insurers.AnyAsync(i => i.UserId == user.UserId && i.InsurerId != insurerId && !i.Deleted))
        {
            throw new ConflictException("This user is already associated with another insurer.");
        }

        insurer.CompanyName = trimmedCompany;
        insurer.ContactPerson = request.ContactPerson.Trim();
        insurer.PhoneNumber = request.PhoneNumber.Trim();
        insurer.UserId = user.UserId;
        insurer.User = user;

        await _db.SaveChangesAsync();
        return MapToDto(insurer);
    }

    public async Task<InsurerResponseDto> GetInsurerByEmailAsync(string email)
    {
        var insurer = await _db.Insurers
            .AsNoTracking()
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.User.Email == email && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Insurer not found with email : {email}");

        return MapToDto(insurer);
    }

    public async Task<InsurerResponseDto> SetDeletedAsync(long insurerId, bool deleted)
    {
        var insurer = await _db.Insurers
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.InsurerId == insurerId)
            ?? await _db.Insurers
                .Include(i => i.User)
                .FirstOrDefaultAsync(i => i.UserId == insurerId);

        if (insurer is not null)
        {
            insurer.Deleted = deleted;
            insurer.User.Enabled = !deleted;
            await _db.SaveChangesAsync();
            return MapToDto(insurer);
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == insurerId)
            ?? throw new ResourceNotFoundException($"Insurer not found with id : {insurerId}");

        user.Enabled = !deleted;
        await _db.SaveChangesAsync();

        return new InsurerResponseDto
        {
            InsurerId = user.UserId,
            UserId = user.UserId,
            CompanyName = user.Username,
            Username = user.Username,
            Email = user.Email,
            Deleted = deleted
        };
    }

    private static InsurerResponseDto MapToDto(Insurer insurer) => new()
    {
        InsurerId = insurer.InsurerId,
        CompanyName = insurer.CompanyName,
        ContactPerson = insurer.ContactPerson,
        PhoneNumber = insurer.PhoneNumber,
        UserId = insurer.UserId,
        Username = insurer.User?.Username,
        Email = insurer.User?.Email,
        Deleted = insurer.Deleted || (insurer.User is not null && !insurer.User.Enabled)
    };
}
