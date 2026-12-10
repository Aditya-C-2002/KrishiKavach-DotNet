using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("farmers")]
[Authorize(Roles = "FARMER,ADMIN")]
public class FarmerController : ControllerBase
{
    private readonly IFarmerService _farmerService;

    public FarmerController(IFarmerService farmerService)
    {
        _farmerService = farmerService;
    }

    [HttpPost]
    public async Task<ActionResult<FarmerResponseDto>> AddNewFarmer([FromBody] FarmerRequestDto request)
    {
        var response = await _farmerService.AddNewFarmerAsync(request);
        return CreatedAtAction(nameof(GetFarmerById), new { farmerId = response.FarmerId }, response);
    }

    [HttpGet]
    public async Task<ActionResult<List<FarmerResponseDto>>> GetAllFarmers()
    {
        return Ok(await _farmerService.GetAllFarmersAsync());
    }

    [HttpGet("{farmerId:long}")]
    public async Task<ActionResult<FarmerResponseDto>> GetFarmerById(long farmerId)
    {
        return Ok(await _farmerService.GetFarmerByIdAsync(farmerId));
    }

    [HttpGet("username/{username}")]
    public async Task<ActionResult<FarmerResponseDto>> GetFarmerByUsername(string username)
    {
        return Ok(await _farmerService.GetFarmerByUsernameAsync(username));
    }

    [HttpPut("{farmerId:long}")]
    public async Task<ActionResult<FarmerResponseDto>> UpdateFarmer(long farmerId, [FromBody] FarmerRequestDto request)
    {
        return Ok(await _farmerService.UpdateFarmerAsync(farmerId, request));
    }

    [HttpGet("search/village/{village}")]
    public async Task<ActionResult<List<FarmerResponseDto>>> GetFarmersByVillage(string village)
    {
        return Ok(await _farmerService.GetFarmersByVillageAsync(village));
    }

    [HttpGet("search/district/{district}")]
    public async Task<ActionResult<List<FarmerResponseDto>>> GetFarmersByDistrict(string district)
    {
        return Ok(await _farmerService.GetFarmersByDistrictAsync(district));
    }

    [HttpGet("search/state/{state}")]
    public async Task<ActionResult<List<FarmerResponseDto>>> GetFarmersByState(string state)
    {
        return Ok(await _farmerService.GetFarmersByStateAsync(state));
    }

    [HttpDelete("{farmerId:long}")]
    public async Task<ActionResult<FarmerResponseDto>> SoftDeleteFarmer(long farmerId)
    {
        return Ok(await _farmerService.SetDeletedAsync(farmerId, true));
    }

    [HttpPut("{farmerId:long}/restore")]
    public async Task<ActionResult<FarmerResponseDto>> RestoreFarmer(long farmerId)
    {
        return Ok(await _farmerService.SetDeletedAsync(farmerId, false));
    }
}
