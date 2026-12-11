using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Models;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("crops")]
[Authorize(Roles = "FARMER,ADMIN")]
public class CropController : ControllerBase
{
    private readonly ICropService _cropService;

    public CropController(ICropService cropService)
    {
        _cropService = cropService;
    }

    [HttpPost]
    [Authorize(Roles = "FARMER")]
    public async Task<ActionResult<CropResponseDto>> AddNewCrop([FromBody] CropRequestDto request)
    {
        var response = await _cropService.AddNewCropAsync(request);
        return CreatedAtAction(nameof(GetCropById), new { cropId = response.CropId }, response);
    }

    [HttpGet]
    public async Task<ActionResult<List<CropResponseDto>>> GetAllCrops()
    {
        return Ok(await _cropService.GetAllCropsAsync());
    }

    [HttpGet("{cropId:long}")]
    public async Task<ActionResult<CropResponseDto>> GetCropById(long cropId)
    {
        return Ok(await _cropService.GetCropByIdAsync(cropId));
    }

    [HttpPut("{cropId:long}")]
    public async Task<ActionResult<CropResponseDto>> UpdateCrop(long cropId, [FromBody] CropRequestDto request)
    {
        return Ok(await _cropService.UpdateCropAsync(cropId, request));
    }

    [HttpGet("farmer/{farmerId:long}")]
    public async Task<ActionResult<List<CropResponseDto>>> GetCropsByFarmerId(long farmerId)
    {
        return Ok(await _cropService.GetCropsByFarmerIdAsync(farmerId));
    }

    [HttpGet("season/{season}")]
    public async Task<ActionResult<List<CropResponseDto>>> GetCropsBySeason(Season season)
    {
        return Ok(await _cropService.GetCropsBySeasonAsync(season));
    }

    [HttpGet("type/{cropType}")]
    public async Task<ActionResult<List<CropResponseDto>>> GetCropsByCropType(CropType cropType)
    {
        return Ok(await _cropService.GetCropsByCropTypeAsync(cropType));
    }

    [HttpGet("farmer/{farmerId:long}/season/{season}")]
    public async Task<ActionResult<List<CropResponseDto>>> GetCropsByFarmerIdAndSeason(long farmerId, Season season)
    {
        return Ok(await _cropService.GetCropsByFarmerIdAndSeasonAsync(farmerId, season));
    }

    [HttpDelete("{cropId:long}")]
    public async Task<ActionResult<CropResponseDto>> SoftDeleteCrop(long cropId)
    {
        return Ok(await _cropService.SetDeletedAsync(cropId, true));
    }

    [HttpPut("{cropId:long}/restore")]
    public async Task<ActionResult<CropResponseDto>> RestoreCrop(long cropId)
    {
        return Ok(await _cropService.SetDeletedAsync(cropId, false));
    }
}
