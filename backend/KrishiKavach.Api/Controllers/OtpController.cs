using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("otp")]
public class OtpController : ControllerBase
{
    private readonly IOtpService _otpService;

    public OtpController(IOtpService otpService)
    {
        _otpService = otpService;
    }

    [AllowAnonymous]
    [HttpPost("send")]
    public async Task<ActionResult<string>> SendOtp([FromBody] SendOtpRequestDto request)
    {
        await _otpService.SendOtpAsync(request.Email);
        return Ok("OTP sent successfully to your email.");
    }

    [AllowAnonymous]
    [HttpPost("verify")]
    public async Task<ActionResult<string>> VerifyOtp([FromBody] VerifyOtpRequestDto request)
    {
        await _otpService.VerifyOtpAsync(request);
        return Ok("Email verified successfully.");
    }
}
