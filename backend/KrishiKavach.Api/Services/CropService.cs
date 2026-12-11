using System.Linq.Expressions;
using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

public class CropService : ICropService
{
    private readonly AppDbContext _db;

    public CropService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<CropResponseDto> AddNewCropAsync(CropRequestDto request)
    {
        if (await _db.Crops.AnyAsync(c => c.SurveyNumber == request.SurveyNumber && !c.Deleted))
        {
            throw new ConflictException($"Survey Number {request.SurveyNumber} already exists in system. Please enter a unique Survey Number.");
        }

        var farmer = await ResolveFarmerAsync(request.FarmerId);

        var crop = new Crop
        {
            CropName = request.CropName.Trim(),
            CropType = request.CropType,
            SurveyNumber = request.SurveyNumber,
            Season = request.Season,
            AreaCultivated = request.AreaCultivated,
            FarmerId = farmer.FarmerId,
            Deleted = false
        };

        _db.Crops.Add(crop);
        await _db.SaveChangesAsync();

        return MapToDto(crop);
    }

    public Task<List<CropResponseDto>> GetAllCropsAsync()
        => QueryCropsAsync(c => !c.Deleted);

    public async Task<CropResponseDto> GetCropByIdAsync(long cropId)
    {
        var crop = await _db.Crops
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.CropId == cropId)
            ?? throw new ResourceNotFoundException($"Crop not found with id : {cropId}");

        if (crop.Deleted)
        {
            throw new ResourceNotFoundException("Crop is deleted");
        }

        return MapToDto(crop);
    }

    public async Task<CropResponseDto> UpdateCropAsync(long cropId, CropRequestDto request)
    {
        var crop = await _db.Crops.FirstOrDefaultAsync(c => c.CropId == cropId)
            ?? throw new ResourceNotFoundException("Crop not found");

        if (crop.Deleted)
        {
            throw new BadRequestException("Cannot update deleted crop");
        }

        if (crop.SurveyNumber != request.SurveyNumber
            && await _db.Crops.AnyAsync(c => c.SurveyNumber == request.SurveyNumber && !c.Deleted))
        {
            throw new ConflictException($"Survey Number {request.SurveyNumber} already exists in system.");
        }

        var farmer = await ResolveFarmerAsync(request.FarmerId);

        crop.CropName = request.CropName.Trim();
        crop.CropType = request.CropType;
        crop.SurveyNumber = request.SurveyNumber;
        crop.Season = request.Season;
        crop.AreaCultivated = request.AreaCultivated;
        crop.FarmerId = farmer.FarmerId;

        await _db.SaveChangesAsync();
        return MapToDto(crop);
    }

    public Task<List<CropResponseDto>> GetCropsByFarmerIdAsync(long farmerId)
        => QueryCropsAsync(c => !c.Deleted && c.FarmerId == farmerId);

    public Task<List<CropResponseDto>> GetCropsBySeasonAsync(Season season)
        => QueryCropsAsync(c => !c.Deleted && c.Season == season);

    public Task<List<CropResponseDto>> GetCropsByCropTypeAsync(CropType cropType)
        => QueryCropsAsync(c => !c.Deleted && c.CropType == cropType);

    public Task<List<CropResponseDto>> GetCropsByFarmerIdAndSeasonAsync(long farmerId, Season season)
        => QueryCropsAsync(c => !c.Deleted && c.FarmerId == farmerId && c.Season == season);

    public async Task<CropResponseDto> SetDeletedAsync(long cropId, bool deleted)
    {
        var crop = await _db.Crops.FirstOrDefaultAsync(c => c.CropId == cropId)
            ?? throw new ResourceNotFoundException("Crop not found");

        if (crop.Deleted == deleted)
        {
            throw new BadRequestException(deleted ? "Crop already deleted" : "Crop is already active");
        }

        crop.Deleted = deleted;
        await _db.SaveChangesAsync();
        return MapToDto(crop);
    }

    private async Task<Farmer> ResolveFarmerAsync(long farmerOrUserId)
    {
        return await _db.Farmers.FirstOrDefaultAsync(f => f.FarmerId == farmerOrUserId && !f.Deleted)
            ?? await _db.Farmers.FirstOrDefaultAsync(f => f.UserId == farmerOrUserId && !f.Deleted)
            ?? throw new ResourceNotFoundException($"Farmer not found with farmerId or userId : {farmerOrUserId}");
    }

    private async Task<List<CropResponseDto>> QueryCropsAsync(Expression<Func<Crop, bool>> predicate)
    {
        return await _db.Crops
            .AsNoTracking()
            .Where(predicate)
            .OrderBy(c => c.CropId)
            .Select(c => new CropResponseDto
            {
                CropId = c.CropId,
                CropName = c.CropName,
                CropType = c.CropType,
                SurveyNumber = c.SurveyNumber,
                Season = c.Season,
                AreaCultivated = c.AreaCultivated,
                FarmerId = c.FarmerId
            })
            .ToListAsync();
    }

    private static CropResponseDto MapToDto(Crop crop) => new()
    {
        CropId = crop.CropId,
        CropName = crop.CropName,
        CropType = crop.CropType,
        SurveyNumber = crop.SurveyNumber,
        Season = crop.Season,
        AreaCultivated = crop.AreaCultivated,
        FarmerId = crop.FarmerId
    };
}
