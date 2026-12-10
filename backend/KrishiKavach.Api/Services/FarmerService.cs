using System.Linq.Expressions;
using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

public class FarmerService : IFarmerService
{
    private readonly AppDbContext _db;

    public FarmerService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<FarmerResponseDto> AddNewFarmerAsync(FarmerRequestDto request)
    {
        if (await _db.Farmers.AnyAsync(f => f.PhoneNo == request.PhoneNo && !f.Deleted))
        {
            throw new ConflictException("Phone number already exists.");
        }

        if (request.AadharNo.HasValue
            && await _db.Farmers.AnyAsync(f => f.AadharNo == request.AadharNo.Value && !f.Deleted))
        {
            throw new ConflictException("Aadhar number already exists.");
        }

        User? user = null;
        if (request.UserId.HasValue)
        {
            user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == request.UserId.Value && !u.Deleted);
        }
        else if (!string.IsNullOrWhiteSpace(request.Email))
        {
            user = await _db.Users.FirstOrDefaultAsync(u => u.Email == request.Email.Trim() && !u.Deleted);
        }

        if (user is null)
        {
            throw new BadRequestException("A valid UserId (or registered Email) is required. Use POST /users to register a new farmer account.");
        }

        if (await _db.Farmers.AnyAsync(f => f.UserId == user.UserId))
        {
            throw new ConflictException("A farmer profile already exists for this user.");
        }

        var farmer = new Farmer
        {
            FullName = request.FName.Trim(),
            PhoneNo = request.PhoneNo,
            AadharNo = request.AadharNo,
            Village = request.Village.Trim(),
            District = request.District.Trim(),
            State = request.State.Trim(),
            BankAccountNo = request.BankAccountNo.Trim(),
            Ifsc = request.Ifsc.Trim(),
            UserId = user.UserId,
            Deleted = false
        };

        _db.Farmers.Add(farmer);
        await _db.SaveChangesAsync();

        farmer.User = user;
        return MapToDto(farmer);
    }

    public async Task<List<FarmerResponseDto>> GetAllFarmersAsync()
    {
        var farmers = await _db.Farmers
            .AsNoTracking()
            .Include(f => f.User)
            .OrderBy(f => f.FarmerId)
            .ToListAsync();

        var dtos = farmers.Select(MapToDto).ToList();

        var existingUserIds = dtos
            .Where(d => d.UserId.HasValue)
            .Select(d => d.UserId!.Value)
            .ToHashSet();

        var fallbackUsers = await _db.Users
            .AsNoTracking()
            .Where(u => u.Role == UserRole.FARMER && !u.Deleted && !existingUserIds.Contains(u.UserId))
            .ToListAsync();

        foreach (var u in fallbackUsers)
        {
            dtos.Add(new FarmerResponseDto
            {
                FarmerId = u.UserId,
                UserId = u.UserId,
                FullName = u.Username,
                FName = u.Username,
                Username = u.Username,
                Email = u.Email,
                Village = "N/A",
                District = "N/A",
                State = "N/A",
                Deleted = !u.Enabled
            });
        }

        return dtos;
    }

    public async Task<FarmerResponseDto> GetFarmerByIdAsync(long farmerId)
    {
        var farmer = await _db.Farmers
            .AsNoTracking()
            .Include(f => f.User)
            .FirstOrDefaultAsync(f => f.FarmerId == farmerId && !f.Deleted)
            ?? throw new ResourceNotFoundException($"Farmer not found with id : {farmerId}");

        return MapToDto(farmer);
    }

    public async Task<FarmerResponseDto> GetFarmerByUsernameAsync(string username)
    {
        var farmer = await _db.Farmers
            .AsNoTracking()
            .Include(f => f.User)
            .FirstOrDefaultAsync(f => f.User.Username == username && !f.Deleted)
            ?? throw new ResourceNotFoundException($"Farmer not found with username : {username}");

        return MapToDto(farmer);
    }

    public async Task<FarmerResponseDto> UpdateFarmerAsync(long farmerId, FarmerRequestDto request)
    {
        var farmer = await _db.Farmers
            .Include(f => f.User)
            .FirstOrDefaultAsync(f => f.FarmerId == farmerId && !f.Deleted)
            ?? throw new ResourceNotFoundException($"Farmer not found with id : {farmerId}");

        if (farmer.PhoneNo != request.PhoneNo
            && await _db.Farmers.AnyAsync(f => f.PhoneNo == request.PhoneNo && !f.Deleted))
        {
            throw new ConflictException("Phone number already exists.");
        }

        if (request.AadharNo.HasValue
            && request.AadharNo != farmer.AadharNo
            && await _db.Farmers.AnyAsync(f => f.AadharNo == request.AadharNo.Value && !f.Deleted))
        {
            throw new ConflictException("Aadhar number already exists.");
        }

        farmer.FullName = request.FName.Trim();
        farmer.PhoneNo = request.PhoneNo;
        farmer.AadharNo = request.AadharNo;
        farmer.Village = request.Village.Trim();
        farmer.District = request.District.Trim();
        farmer.State = request.State.Trim();
        farmer.BankAccountNo = request.BankAccountNo.Trim();
        farmer.Ifsc = request.Ifsc.Trim();

        if (!string.IsNullOrWhiteSpace(request.Email)
            && !string.Equals(farmer.User.Email, request.Email.Trim(), StringComparison.Ordinal))
        {
            var trimmedEmail = request.Email.Trim();
            if (await _db.Users.AnyAsync(u => u.Email == trimmedEmail && u.UserId != farmer.UserId && !u.Deleted))
            {
                throw new ConflictException("Email already exists.");
            }
            farmer.User.Email = trimmedEmail;
        }

        await _db.SaveChangesAsync();
        return MapToDto(farmer);
    }

    public Task<List<FarmerResponseDto>> GetFarmersByVillageAsync(string village)
        => SearchFarmersAsync(f => !f.Deleted && f.Village != null && f.Village.ToLower() == village.ToLower());

    public Task<List<FarmerResponseDto>> GetFarmersByDistrictAsync(string district)
        => SearchFarmersAsync(f => !f.Deleted && f.District != null && f.District.ToLower() == district.ToLower());

    public Task<List<FarmerResponseDto>> GetFarmersByStateAsync(string state)
        => SearchFarmersAsync(f => !f.Deleted && f.State != null && f.State.ToLower() == state.ToLower());

    public async Task<FarmerResponseDto> SetDeletedAsync(long farmerId, bool deleted)
    {
        var farmer = await _db.Farmers
            .Include(f => f.User)
            .FirstOrDefaultAsync(f => f.FarmerId == farmerId)
            ?? await _db.Farmers
                .Include(f => f.User)
                .FirstOrDefaultAsync(f => f.UserId == farmerId);

        if (farmer is not null)
        {
            farmer.Deleted = deleted;
            farmer.User.Enabled = !deleted;
            await _db.SaveChangesAsync();
            return MapToDto(farmer);
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == farmerId)
            ?? throw new ResourceNotFoundException($"Farmer not found with id : {farmerId}");

        user.Enabled = !deleted;
        await _db.SaveChangesAsync();

        return new FarmerResponseDto
        {
            FarmerId = user.UserId,
            UserId = user.UserId,
            FullName = user.Username,
            FName = user.Username,
            Username = user.Username,
            Email = user.Email,
            Deleted = deleted
        };
    }

    private async Task<List<FarmerResponseDto>> SearchFarmersAsync(Expression<Func<Farmer, bool>> predicate)
    {
        var farmers = await _db.Farmers
            .AsNoTracking()
            .Include(f => f.User)
            .Where(predicate)
            .ToListAsync();

        return farmers.Select(MapToDto).ToList();
    }

    private static FarmerResponseDto MapToDto(Farmer farmer) => new()
    {
        FarmerId = farmer.FarmerId,
        FName = farmer.FullName,
        FullName = farmer.FullName,
        PhoneNo = farmer.PhoneNo,
        AadharNo = farmer.AadharNo,
        Village = farmer.Village,
        District = farmer.District,
        State = farmer.State,
        BankAccountNo = farmer.BankAccountNo,
        Ifsc = farmer.Ifsc,
        UserId = farmer.UserId,
        Username = farmer.User?.Username,
        Email = farmer.User?.Email,
        Deleted = farmer.Deleted
    };
}
