using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("inspectors")]
[Authorize(Roles = "INSPECTOR,INSURER,ADMIN")]
public class InspectorController : ControllerBase
{
    private readonly IInspectorService _inspectorService;

    public InspectorController(IInspectorService inspectorService)
    {
        _inspectorService = inspectorService;
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<InspectorResponseDto>> AddNewInspector([FromBody] InspectorRequestDto request)
    {
        var response = await _inspectorService.AddNewInspectorAsync(request);
        return CreatedAtAction(nameof(GetInspectorById), new { inspectorId = response.InspectorId }, response);
    }

    [HttpGet]
    public async Task<ActionResult<List<InspectorResponseDto>>> GetAllInspectors()
    {
        return Ok(await _inspectorService.GetAllInspectorsAsync());
    }

    [HttpGet("{inspectorId:long}")]
    [Authorize(Roles = "INSPECTOR,ADMIN")]
    public async Task<ActionResult<InspectorResponseDto>> GetInspectorById(long inspectorId)
    {
        return Ok(await _inspectorService.GetInspectorByIdAsync(inspectorId));
    }

    [HttpPut("{inspectorId:long}")]
    [Authorize(Roles = "INSPECTOR,ADMIN")]
    public async Task<ActionResult<InspectorResponseDto>> UpdateInspector(
        long inspectorId,
        [FromBody] InspectorRequestDto request)
    {
        return Ok(await _inspectorService.UpdateInspectorAsync(inspectorId, request));
    }

    [HttpGet("email/{email}")]
    [Authorize(Roles = "INSPECTOR,ADMIN")]
    public async Task<ActionResult<InspectorResponseDto>> GetInspectorByEmail(string email)
    {
        return Ok(await _inspectorService.GetInspectorByEmailAsync(email));
    }

    [HttpGet("user/{userId:long}")]
    [Authorize(Roles = "INSPECTOR,ADMIN")]
    public async Task<ActionResult<InspectorResponseDto>> GetInspectorByUserId(long userId)
    {
        return Ok(await _inspectorService.GetInspectorByUserIdAsync(userId));
    }

    [HttpGet("username/{username}")]
    [Authorize(Roles = "INSPECTOR,ADMIN")]
    public async Task<ActionResult<InspectorResponseDto>> GetInspectorByUsername(string username)
    {
        return Ok(await _inspectorService.GetInspectorByUsernameAsync(username));
    }

    [HttpGet("district/{district}")]
    public async Task<ActionResult<List<InspectorResponseDto>>> GetInspectorsByDistrict(string district)
    {
        return Ok(await _inspectorService.GetInspectorsByDistrictAsync(district));
    }

    [HttpDelete("{inspectorId:long}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<InspectorResponseDto>> SoftDeleteInspector(long inspectorId)
    {
        return Ok(await _inspectorService.SetDeletedAsync(inspectorId, true));
    }

    [HttpPut("{inspectorId:long}/restore")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<InspectorResponseDto>> RestoreInspector(long inspectorId)
    {
        return Ok(await _inspectorService.SetDeletedAsync(inspectorId, false));
    }
}
