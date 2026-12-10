using KrishiKavach.Api.DTOs;

namespace KrishiKavach.Api.Services;

public interface IFarmerService
{
    Task<FarmerResponseDto> AddNewFarmerAsync(FarmerRequestDto request);
    Task<List<FarmerResponseDto>> GetAllFarmersAsync();
    Task<FarmerResponseDto> GetFarmerByIdAsync(long farmerId);
    Task<FarmerResponseDto> GetFarmerByUsernameAsync(string username);
    Task<FarmerResponseDto> UpdateFarmerAsync(long farmerId, FarmerRequestDto request);
    Task<List<FarmerResponseDto>> GetFarmersByVillageAsync(string village);
    Task<List<FarmerResponseDto>> GetFarmersByDistrictAsync(string district);
    Task<List<FarmerResponseDto>> GetFarmersByStateAsync(string state);
    Task<FarmerResponseDto> SetDeletedAsync(long farmerId, bool deleted);
}
