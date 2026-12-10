using System.Security.Cryptography;
using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

public class OtpService : IOtpService
{
    private readonly AppDbContext _db;
    private readonly IEmailService _emailService;

    public OtpService(AppDbContext db, IEmailService emailService)
    {
        _db = db;
        _emailService = emailService;
    }

    public async Task SendOtpAsync(string email)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email && !u.Deleted)
            ?? throw new ResourceNotFoundException($"User not found with email: {email}");

        if (user.EmailVerified)
        {
            throw new BadRequestException("Email is already verified.");
        }

        var otp = RandomNumberGenerator.GetInt32(0, 1_000_000).ToString("D6");
        user.Otp = otp;
        user.OtpExpiry = DateTime.UtcNow.AddMinutes(5);

        await _db.SaveChangesAsync();
        await _emailService.SendOtpEmailAsync(email, otp);
    }

    public async Task VerifyOtpAsync(VerifyOtpRequestDto request)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == request.Email && !u.Deleted)
            ?? throw new ResourceNotFoundException($"User not found with email: {request.Email}");

        if (user.EmailVerified)
        {
            throw new BadRequestException("Email is already verified.");
        }

        if (string.IsNullOrEmpty(user.Otp) || user.OtpExpiry is null)
        {
            throw new BadRequestException("OTP not found. Please request a new OTP.");
        }

        if (DateTime.UtcNow > user.OtpExpiry.Value)
        {
            throw new BadRequestException("OTP has expired. Please request a new OTP.");
        }

        if (!string.Equals(user.Otp, request.Otp.Trim(), StringComparison.Ordinal))
        {
            throw new BadRequestException("Invalid OTP.");
        }

        user.EmailVerified = true;
        user.Otp = null;
        user.OtpExpiry = null;

        await _db.SaveChangesAsync();
    }
}
