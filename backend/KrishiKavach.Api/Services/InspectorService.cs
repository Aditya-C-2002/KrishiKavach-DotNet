using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

public class InspectorService : IInspectorService
{
    private readonly AppDbContext _db;

    public InspectorService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<InspectorResponseDto> AddNewInspectorAsync(InspectorRequestDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Password))
        {
            throw new BadRequestException("Password is required.");
        }

        if (await _db.Inspectors.AnyAsync(i => i.PhoneNumber == request.PhoneNumber && !i.Deleted))
        {
            throw new ConflictException("Inspector with phone number already exists.");
        }

        if (await _db.Users.AnyAsync(u => u.Username == request.Username && !u.Deleted))
        {
            throw new ConflictException("Username already exists.");
        }

        if (await _db.Users.AnyAsync(u => u.Email == request.Email && !u.Deleted))
        {
            throw new ConflictException("Email already exists.");
        }

        await using var transaction = await _db.Database.BeginTransactionAsync();

        var user = new User
        {
            Username = request.Username.Trim(),
            Email = request.Email.Trim(),
            Password = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = UserRole.INSPECTOR,
            Enabled = true,
            EmailVerified = false,
            Deleted = false
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var inspector = new Inspector
        {
            FullName = request.FullName.Trim(),
            PhoneNumber = request.PhoneNumber,
            District = request.District.Trim(),
            State = request.State.Trim(),
            UserId = user.UserId,
            Deleted = false
        };

        _db.Inspectors.Add(inspector);
        await _db.SaveChangesAsync();
        await transaction.CommitAsync();

        inspector.User = user;
        return MapToDto(inspector);
    }

    public async Task<List<InspectorResponseDto>> GetAllInspectorsAsync()
    {
        var inspectors = await _db.Inspectors
            .AsNoTracking()
            .Include(i => i.User)
            .OrderBy(i => i.InspectorId)
            .ToListAsync();

        var dtos = inspectors.Select(MapToDto).ToList();
        var existingUserIds = dtos.Where(d => d.UserId.HasValue).Select(d => d.UserId!.Value).ToHashSet();

        var fallbackUsers = await _db.Users
            .AsNoTracking()
            .Where(u => u.Role == UserRole.INSPECTOR && !u.Deleted && !existingUserIds.Contains(u.UserId))
            .ToListAsync();

        foreach (var u in fallbackUsers)
        {
            dtos.Add(new InspectorResponseDto
            {
                InspectorId = u.UserId,
                UserId = u.UserId,
                FullName = u.Username,
                Username = u.Username,
                Email = u.Email,
                Role = UserRole.INSPECTOR,
                Deleted = !u.Enabled
            });
        }

        return dtos;
    }

    public async Task<InspectorResponseDto> GetInspectorByIdAsync(long inspectorId)
    {
        var inspector = await _db.Inspectors
            .AsNoTracking()
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.InspectorId == inspectorId && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Inspector not found with id : {inspectorId}");

        return MapToDto(inspector);
    }

    public async Task<InspectorResponseDto> UpdateInspectorAsync(long inspectorId, InspectorRequestDto request)
    {
        var inspector = await _db.Inspectors
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.InspectorId == inspectorId && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Inspector not found with id : {inspectorId}");

        if (inspector.PhoneNumber != request.PhoneNumber
            && await _db.Inspectors.AnyAsync(i => i.PhoneNumber == request.PhoneNumber && !i.Deleted))
        {
            throw new ConflictException("Phone number already exists.");
        }

        if (!string.Equals(inspector.User.Username, request.Username, StringComparison.Ordinal)
            && await _db.Users.AnyAsync(u => u.Username == request.Username && !u.Deleted))
        {
            throw new ConflictException("Username already exists.");
        }

        if (!string.Equals(inspector.User.Email, request.Email, StringComparison.Ordinal)
            && await _db.Users.AnyAsync(u => u.Email == request.Email && !u.Deleted))
        {
            throw new ConflictException("Email already exists.");
        }

        inspector.FullName = request.FullName.Trim();
        inspector.PhoneNumber = request.PhoneNumber;
        inspector.District = request.District.Trim();
        inspector.State = request.State.Trim();

        inspector.User.Username = request.Username.Trim();
        inspector.User.Email = request.Email.Trim();

        if (!string.IsNullOrWhiteSpace(request.Password))
        {
            inspector.User.Password = BCrypt.Net.BCrypt.HashPassword(request.Password);
        }

        await _db.SaveChangesAsync();
        return MapToDto(inspector);
    }

    public async Task<InspectorResponseDto> GetInspectorByEmailAsync(string email)
    {
        var inspector = await _db.Inspectors
            .AsNoTracking()
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.User.Email == email && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Inspector not found with email : {email}");

        return MapToDto(inspector);
    }

    public async Task<InspectorResponseDto> GetInspectorByUserIdAsync(long userId)
    {
        var inspector = await _db.Inspectors
            .AsNoTracking()
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.UserId == userId && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Inspector not found with user id: {userId}");

        return MapToDto(inspector);
    }

    public async Task<InspectorResponseDto> GetInspectorByUsernameAsync(string username)
    {
        var inspector = await _db.Inspectors
            .AsNoTracking()
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.User.Username.ToLower() == username.ToLower() && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Inspector not found with username: {username}");

        return MapToDto(inspector);
    }

    public async Task<List<InspectorResponseDto>> GetInspectorsByDistrictAsync(string district)
    {
        var inspectors = await _db.Inspectors
            .AsNoTracking()
            .Include(i => i.User)
            .Where(i => !i.Deleted && i.District.ToLower() == district.ToLower())
            .ToListAsync();

        return inspectors.Select(MapToDto).ToList();
    }

    public async Task<InspectorResponseDto> SetDeletedAsync(long inspectorId, bool deleted)
    {
        var inspector = await _db.Inspectors
            .Include(i => i.User)
            .FirstOrDefaultAsync(i => i.InspectorId == inspectorId)
            ?? await _db.Inspectors
                .Include(i => i.User)
                .FirstOrDefaultAsync(i => i.UserId == inspectorId);

        if (inspector is not null)
        {
            inspector.Deleted = deleted;
            inspector.User.Enabled = !deleted;
            await _db.SaveChangesAsync();
            return MapToDto(inspector);
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == inspectorId)
            ?? throw new ResourceNotFoundException($"Inspector not found with id : {inspectorId}");

        user.Enabled = !deleted;
        await _db.SaveChangesAsync();

        return new InspectorResponseDto
        {
            InspectorId = user.UserId,
            UserId = user.UserId,
            FullName = user.Username,
            Username = user.Username,
            Email = user.Email,
            Role = UserRole.INSPECTOR,
            Deleted = deleted
        };
    }

    private static InspectorResponseDto MapToDto(Inspector inspector) => new()
    {
        InspectorId = inspector.InspectorId,
        FullName = inspector.FullName,
        PhoneNumber = inspector.PhoneNumber,
        District = inspector.District,
        State = inspector.State,
        UserId = inspector.UserId,
        Username = inspector.User?.Username,
        Email = inspector.User?.Email,
        Role = inspector.User?.Role ?? UserRole.INSPECTOR,
        Deleted = inspector.Deleted || (inspector.User is not null && !inspector.User.Enabled)
    };
}
