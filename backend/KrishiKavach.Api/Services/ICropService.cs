using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.Services;

public interface ICropService
{
    Task<CropResponseDto> AddNewCropAsync(CropRequestDto request);
    Task<List<CropResponseDto>> GetAllCropsAsync();
    Task<CropResponseDto> GetCropByIdAsync(long cropId);
    Task<CropResponseDto> UpdateCropAsync(long cropId, CropRequestDto request);
    Task<List<CropResponseDto>> GetCropsByFarmerIdAsync(long farmerId);
    Task<List<CropResponseDto>> GetCropsBySeasonAsync(Season season);
    Task<List<CropResponseDto>> GetCropsByCropTypeAsync(CropType cropType);
    Task<List<CropResponseDto>> GetCropsByFarmerIdAndSeasonAsync(long farmerId, Season season);
    Task<CropResponseDto> SetDeletedAsync(long cropId, bool deleted);
}
