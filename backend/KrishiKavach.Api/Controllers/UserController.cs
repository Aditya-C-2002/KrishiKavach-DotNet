using System.Security.Claims;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("users")]
public class UserController : ControllerBase
{
    private readonly IUserService _userService;

    public UserController(IUserService userService)
    {
        _userService = userService;
    }

    [AllowAnonymous]
    [HttpPost]
    public async Task<ActionResult<UserResponseDto>> Register([FromBody] UserRequestDto request)
    {
        var response = await _userService.RegisterAsync(request);
        return CreatedAtAction(nameof(GetUserById), new { userId = response.UserId }, response);
    }

    [Authorize(Roles = "ADMIN")]
    [HttpGet]
    public async Task<ActionResult<List<UserResponseDto>>> GetAllUsers()
    {
        return Ok(await _userService.GetAllAsync());
    }

    [Authorize]
    [HttpGet("{userId:long}")]
    public async Task<ActionResult<UserResponseDto>> GetUserById(long userId)
    {
        if (!IsOwnerOrAdmin(userId))
        {
            return Forbid();
        }

        return Ok(await _userService.GetByIdAsync(userId));
    }

    [Authorize]
    [HttpPut("{userId:long}")]
    public async Task<ActionResult<UserResponseDto>> UpdateUser(long userId, [FromBody] UpdateUserRequestDto request)
    {
        if (!IsOwnerOrAdmin(userId))
        {
            return Forbid();
        }

        return Ok(await _userService.UpdateAsync(userId, request));
    }

    [Authorize]
    [HttpPut("{userId:long}/change-password")]
    public async Task<ActionResult<string>> ChangePassword(long userId, [FromBody] ChangePasswordRequestDto request)
    {
        if (!IsOwnerOrAdmin(userId))
        {
            return Forbid();
        }

        await _userService.ChangePasswordAsync(userId, request);
        return Ok("Password changed successfully.");
    }

    [AllowAnonymous]
    [HttpPost("forgot-password")]
    public async Task<ActionResult<string>> ForgotPassword([FromBody] ForgotPasswordRequestDto request)
    {
        await _userService.ForgotPasswordAsync(request);
        return Ok("Password reset link has been sent to your email.");
    }

    [AllowAnonymous]
    [HttpPost("reset-password")]
    public async Task<ActionResult<string>> ResetPassword([FromBody] ResetPasswordRequestDto request)
    {
        await _userService.ResetPasswordAsync(request);
        return Ok("Password reset successfully.");
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPut("{userId:long}/disable")]
    public async Task<ActionResult<UserResponseDto>> DisableUser(long userId)
    {
        return Ok(await _userService.SetEnabledAsync(userId, false));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPut("{userId:long}/enable")]
    public async Task<ActionResult<UserResponseDto>> EnableUser(long userId)
    {
        return Ok(await _userService.SetEnabledAsync(userId, true));
    }

    private bool IsOwnerOrAdmin(long targetUserId)
    {
        if (User.IsInRole("ADMIN"))
        {
            return true;
        }

        var idClaim = User.FindFirstValue("userId") ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        return long.TryParse(idClaim, out var currentUserId) && currentUserId == targetUserId;
    }
}
