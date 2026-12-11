using KrishiKavach.Api.DTOs;

namespace KrishiKavach.Api.Services;

public interface IInsurerService
{
    Task<InsurerResponseDto> AddNewInsurerAsync(InsurerRequestDto request);
    Task<InsurerResponseDto> GetInsurerByIdAsync(long insurerId);
    Task<InsurerResponseDto> GetInsurerByUsernameAsync(string username);
    Task<InsurerResponseDto> GetInsurerByUserIdAsync(long userId);
    Task<List<InsurerResponseDto>> GetAllInsurersAsync();
    Task<InsurerResponseDto> UpdateInsurerAsync(long insurerId, InsurerRequestDto request);
    Task<InsurerResponseDto> GetInsurerByEmailAsync(string email);
    Task<InsurerResponseDto> SetDeletedAsync(long insurerId, bool deleted);
}
