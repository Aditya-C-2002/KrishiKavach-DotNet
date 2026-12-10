using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

public class UserService : IUserService
{
    private readonly AppDbContext _db;
    private readonly IOtpService _otpService;
    private readonly IEmailService _emailService;

    public UserService(AppDbContext db, IOtpService otpService, IEmailService emailService)
    {
        _db = db;
        _otpService = otpService;
        _emailService = emailService;
    }

    public async Task<UserResponseDto> RegisterAsync(UserRequestDto request)
    {
        if (request.Role == UserRole.ADMIN)
        {
            throw new BadRequestException("Public registration is not permitted for Admin accounts.");
        }

        if (await _db.Users.AnyAsync(u => u.Username == request.Username))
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
            Role = request.Role,
            Enabled = true,
            EmailVerified = false,
            Deleted = false
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        await CreateRoleProfileAsync(user, request);
        await _db.SaveChangesAsync();

        await _otpService.SendOtpAsync(user.Email);
        await transaction.CommitAsync();

        return await BuildUserResponseAsync(user);
    }

    public async Task<List<UserResponseDto>> GetAllAsync()
    {
        var users = await _db.Users
            .Where(u => !u.Deleted)
            .OrderBy(u => u.UserId)
            .ToListAsync();

        var result = new List<UserResponseDto>(users.Count);
        foreach (var user in users)
        {
            result.Add(await BuildUserResponseAsync(user));
        }

        return result;
    }

    public async Task<UserResponseDto> GetByIdAsync(long userId)
    {
        var user = await FindActiveUserAsync(userId);
        return await BuildUserResponseAsync(user);
    }

    public async Task<UserResponseDto> UpdateAsync(long userId, UpdateUserRequestDto request)
    {
        var user = await FindActiveUserAsync(userId);

        if (!string.Equals(user.Username, request.Username, StringComparison.Ordinal)
            && await _db.Users.AnyAsync(u => u.Username == request.Username))
        {
            throw new ConflictException("Username already exists.");
        }

        if (!string.Equals(user.Email, request.Email, StringComparison.Ordinal)
            && await _db.Users.AnyAsync(u => u.Email == request.Email && !u.Deleted))
        {
            throw new ConflictException("Email already exists.");
        }

        user.Username = request.Username.Trim();
        user.Email = request.Email.Trim();

        await UpdateRoleProfileAsync(user, request);
        await _db.SaveChangesAsync();

        return await BuildUserResponseAsync(user);
    }

    public async Task ChangePasswordAsync(long userId, ChangePasswordRequestDto request)
    {
        var user = await FindActiveUserAsync(userId);

        if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.Password))
        {
            throw new BadRequestException("Current password is incorrect.");
        }

        if (!string.Equals(request.NewPassword, request.ConfirmPassword, StringComparison.Ordinal))
        {
            throw new BadRequestException("New password and confirm password do not match.");
        }

        user.Password = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        await _db.SaveChangesAsync();
    }

    public async Task ForgotPasswordAsync(ForgotPasswordRequestDto request)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == request.Email && !u.Deleted)
            ?? throw new ResourceNotFoundException($"No user found with email: {request.Email}");

        var resetToken = Guid.NewGuid().ToString();
        user.ResetToken = resetToken;
        user.TokenExpiry = DateTime.UtcNow.AddMinutes(15);

        await _db.SaveChangesAsync();
        await _emailService.SendResetPasswordEmailAsync(user.Email, user.Username, resetToken);
    }

    public async Task ResetPasswordAsync(ResetPasswordRequestDto request)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.ResetToken == request.Token && !u.Deleted)
            ?? throw new ResourceNotFoundException("Invalid or expired reset token.");

        if (user.TokenExpiry is null || user.TokenExpiry.Value < DateTime.UtcNow)
        {
            throw new BadRequestException("Reset token has expired.");
        }

        if (!string.Equals(request.NewPassword, request.ConfirmPassword, StringComparison.Ordinal))
        {
            throw new BadRequestException("New password and confirm password do not match.");
        }

        user.Password = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        user.ResetToken = null;
        user.TokenExpiry = null;

        await _db.SaveChangesAsync();
    }

    public async Task<UserResponseDto> SetEnabledAsync(long userId, bool enabled)
    {
        var user = await FindActiveUserAsync(userId);
        user.Enabled = enabled;
        await _db.SaveChangesAsync();

        return await BuildUserResponseAsync(user);
    }

    private async Task<User> FindActiveUserAsync(long userId)
    {
        return await _db.Users.FirstOrDefaultAsync(u => u.UserId == userId && !u.Deleted)
            ?? throw new ResourceNotFoundException($"User not found with id : {userId}");
    }

    private Task CreateRoleProfileAsync(User user, UserRequestDto request)
    {
        var fallbackName = !string.IsNullOrWhiteSpace(request.FullName)
            ? request.FullName.Trim()
            : user.Username;

        var fallbackPhone = request.PhoneNo ?? (9000000000L + (user.UserId % 900000000L));

        switch (user.Role)
        {
            case UserRole.FARMER:
                _db.Farmers.Add(new Farmer
                {
                    UserId = user.UserId,
                    FullName = fallbackName,
                    PhoneNo = fallbackPhone,
                    AadharNo = request.AadharNo,
                    Village = string.IsNullOrWhiteSpace(request.Village) ? "Default Village" : request.Village.Trim(),
                    District = string.IsNullOrWhiteSpace(request.District) ? "Default District" : request.District.Trim(),
                    State = string.IsNullOrWhiteSpace(request.State) ? "Default State" : request.State.Trim(),
                    Pincode = request.Pincode,
                    LandArea = request.LandArea,
                    Gender = request.Gender,
                    BankAccountNo = string.IsNullOrWhiteSpace(request.BankAccountNo)
                        ? $"ACC{user.UserId:D8}"
                        : request.BankAccountNo.Trim(),
                    Ifsc = string.IsNullOrWhiteSpace(request.Ifsc) ? "SBIN0001234" : request.Ifsc.Trim(),
                    Deleted = false
                });
                break;

            case UserRole.INSURER:
                var companyName = !string.IsNullOrWhiteSpace(request.CompanyName)
                    ? request.CompanyName.Trim()
                    : $"{fallbackName} Insurance";
                var contactPerson = !string.IsNullOrWhiteSpace(request.ContactPerson)
                    ? request.ContactPerson.Trim()
                    : fallbackName;
                var phoneStr = !string.IsNullOrWhiteSpace(request.PhoneNumber)
                    ? request.PhoneNumber.Trim()
                    : fallbackPhone.ToString();

                _db.Insurers.Add(new Insurer
                {
                    UserId = user.UserId,
                    CompanyName = companyName,
                    ContactPerson = contactPerson,
                    PhoneNumber = phoneStr,
                    Deleted = false
                });
                break;

            case UserRole.INSPECTOR:
                _db.Inspectors.Add(new Inspector
                {
                    UserId = user.UserId,
                    FullName = fallbackName,
                    PhoneNumber = fallbackPhone,
                    District = string.IsNullOrWhiteSpace(request.District) ? "Central District" : request.District.Trim(),
                    State = string.IsNullOrWhiteSpace(request.State) ? "Default State" : request.State.Trim(),
                    Deleted = false
                });
                break;
        }

        return Task.CompletedTask;
    }

    private async Task UpdateRoleProfileAsync(User user, UpdateUserRequestDto request)
    {
        if (user.Role == UserRole.FARMER)
        {
            var farmer = await _db.Farmers.FirstOrDefaultAsync(f => f.UserId == user.UserId && !f.Deleted);
            if (farmer is not null)
            {
                if (!string.IsNullOrWhiteSpace(request.FullName)) farmer.FullName = request.FullName.Trim();
                if (request.PhoneNo.HasValue) farmer.PhoneNo = request.PhoneNo.Value;
                if (!string.IsNullOrWhiteSpace(request.Village)) farmer.Village = request.Village.Trim();
                if (!string.IsNullOrWhiteSpace(request.District)) farmer.District = request.District.Trim();
                if (!string.IsNullOrWhiteSpace(request.State)) farmer.State = request.State.Trim();
            }
        }
        else if (user.Role == UserRole.INSPECTOR)
        {
            var inspector = await _db.Inspectors.FirstOrDefaultAsync(i => i.UserId == user.UserId && !i.Deleted);
            if (inspector is not null)
            {
                if (!string.IsNullOrWhiteSpace(request.FullName)) inspector.FullName = request.FullName.Trim();
                if (request.PhoneNo.HasValue) inspector.PhoneNumber = request.PhoneNo.Value;
                if (!string.IsNullOrWhiteSpace(request.District)) inspector.District = request.District.Trim();
                if (!string.IsNullOrWhiteSpace(request.State)) inspector.State = request.State.Trim();
            }
        }
        else if (user.Role == UserRole.INSURER)
        {
            var insurer = await _db.Insurers.FirstOrDefaultAsync(i => i.UserId == user.UserId && !i.Deleted);
            if (insurer is not null)
            {
                if (!string.IsNullOrWhiteSpace(request.FullName)) insurer.ContactPerson = request.FullName.Trim();
                if (request.PhoneNo.HasValue) insurer.PhoneNumber = request.PhoneNo.Value.ToString();
            }
        }
    }

    private async Task<UserResponseDto> BuildUserResponseAsync(User user)
    {
        var dto = new UserResponseDto
        {
            UserId = user.UserId,
            Username = user.Username,
            Email = user.Email,
            Role = user.Role,
            Enabled = user.Enabled,
            EmailVerified = user.EmailVerified
        };

        if (user.Role == UserRole.FARMER)
        {
            var farmer = await _db.Farmers.AsNoTracking()
                .FirstOrDefaultAsync(f => f.UserId == user.UserId && !f.Deleted);
            if (farmer is not null)
            {
                dto.FullName = farmer.FullName;
                dto.PhoneNo = farmer.PhoneNo;
                dto.Village = farmer.Village;
                dto.District = farmer.District;
                dto.State = farmer.State;
            }
        }
        else if (user.Role == UserRole.INSPECTOR)
        {
            var inspector = await _db.Inspectors.AsNoTracking()
                .FirstOrDefaultAsync(i => i.UserId == user.UserId && !i.Deleted);
            if (inspector is not null)
            {
                dto.FullName = inspector.FullName;
                dto.PhoneNo = inspector.PhoneNumber;
                dto.District = inspector.District;
                dto.State = inspector.State;
            }
        }
        else if (user.Role == UserRole.INSURER)
        {
            var insurer = await _db.Insurers.AsNoTracking()
                .FirstOrDefaultAsync(i => i.UserId == user.UserId && !i.Deleted);
            if (insurer is not null)
            {
                dto.FullName = insurer.ContactPerson;
                if (long.TryParse(insurer.PhoneNumber, out var parsedPhone))
                {
                    dto.PhoneNo = parsedPhone;
                }
            }
        }

        return dto;
    }
}
