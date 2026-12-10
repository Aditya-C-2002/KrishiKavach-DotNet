using KrishiKavach.Api.DTOs;

namespace KrishiKavach.Api.Services;

public interface IUserService
{
    Task<UserResponseDto> RegisterAsync(UserRequestDto request);
    Task<List<UserResponseDto>> GetAllAsync();
    Task<UserResponseDto> GetByIdAsync(long userId);
    Task<UserResponseDto> UpdateAsync(long userId, UpdateUserRequestDto request);
    Task ChangePasswordAsync(long userId, ChangePasswordRequestDto request);
    Task ForgotPasswordAsync(ForgotPasswordRequestDto request);
    Task ResetPasswordAsync(ResetPasswordRequestDto request);
    Task<UserResponseDto> SetEnabledAsync(long userId, bool enabled);
}
