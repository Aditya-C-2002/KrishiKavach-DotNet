using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly IJwtService _jwtService;

    public AuthService(AppDbContext db, IJwtService jwtService)
    {
        _db = db;
        _jwtService = jwtService;
    }

    public async Task<JwtResponseDto> LoginAsync(LoginRequestDto request)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Username == request.Username && !u.Deleted);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.Password))
        {
            throw new UnauthorizedException("Invalid username or password.");
        }

        if (!user.Enabled)
        {
            throw new UnauthorizedException("User account is disabled.");
        }

        long? farmerId = null;
        long? insurerId = null;
        long? inspectorId = null;

        switch (user.Role)
        {
            case UserRole.FARMER:
                farmerId = await _db.Farmers
                    .Where(f => f.UserId == user.UserId && !f.Deleted)
                    .Select(f => (long?)f.FarmerId)
                    .FirstOrDefaultAsync()
                    ?? throw new ResourceNotFoundException("Farmer profile not found.");
                break;

            case UserRole.INSURER:
                insurerId = await _db.Insurers
                    .Where(i => i.UserId == user.UserId && !i.Deleted)
                    .Select(i => (long?)i.InsurerId)
                    .FirstOrDefaultAsync()
                    ?? throw new ResourceNotFoundException("Insurer profile not found.");
                break;

            case UserRole.INSPECTOR:
                inspectorId = await _db.Inspectors
                    .Where(i => i.UserId == user.UserId && !i.Deleted)
                    .Select(i => (long?)i.InspectorId)
                    .FirstOrDefaultAsync()
                    ?? throw new ResourceNotFoundException("Inspector profile not found.");
                break;
        }

        var token = _jwtService.GenerateToken(user);

        return new JwtResponseDto
        {
            Token = token,
            TokenType = "Bearer",
            UserId = user.UserId,
            Username = user.Username,
            Email = user.Email,
            Role = user.Role,
            FarmerId = farmerId,
            InsurerId = insurerId,
            InspectorId = inspectorId,
            ExpiresInMillis = _jwtService.ExpirationMillis
        };
    }
}
