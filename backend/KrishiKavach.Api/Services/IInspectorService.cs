using KrishiKavach.Api.DTOs;

namespace KrishiKavach.Api.Services;

public interface IInspectorService
{
    Task<InspectorResponseDto> AddNewInspectorAsync(InspectorRequestDto request);
    Task<List<InspectorResponseDto>> GetAllInspectorsAsync();
    Task<InspectorResponseDto> GetInspectorByIdAsync(long inspectorId);
    Task<InspectorResponseDto> UpdateInspectorAsync(long inspectorId, InspectorRequestDto request);
    Task<InspectorResponseDto> GetInspectorByEmailAsync(string email);
    Task<InspectorResponseDto> GetInspectorByUserIdAsync(long userId);
    Task<InspectorResponseDto> GetInspectorByUsernameAsync(string username);
    Task<List<InspectorResponseDto>> GetInspectorsByDistrictAsync(string district);
    Task<InspectorResponseDto> SetDeletedAsync(long inspectorId, bool deleted);
}
