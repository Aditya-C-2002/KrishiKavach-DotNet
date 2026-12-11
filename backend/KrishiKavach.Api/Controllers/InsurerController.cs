using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("insurers")]
[Authorize(Roles = "FARMER,INSURER,ADMIN")]
public class InsurerController : ControllerBase
{
    private readonly IInsurerService _insurerService;

    public InsurerController(IInsurerService insurerService)
    {
        _insurerService = insurerService;
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<InsurerResponseDto>> AddNewInsurer([FromBody] InsurerRequestDto request)
    {
        var response = await _insurerService.AddNewInsurerAsync(request);
        return CreatedAtAction(nameof(GetInsurerById), new { insurerId = response.InsurerId }, response);
    }

    [HttpGet("{insurerId:long}")]
    public async Task<ActionResult<InsurerResponseDto>> GetInsurerById(long insurerId)
    {
        return Ok(await _insurerService.GetInsurerByIdAsync(insurerId));
    }

    [HttpGet("username/{username}")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<InsurerResponseDto>> GetInsurerByUsername(string username)
    {
        return Ok(await _insurerService.GetInsurerByUsernameAsync(username));
    }

    [HttpGet("user/{userId:long}")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<InsurerResponseDto>> GetInsurerByUserId(long userId)
    {
        return Ok(await _insurerService.GetInsurerByUserIdAsync(userId));
    }

    [HttpGet]
    public async Task<ActionResult<List<InsurerResponseDto>>> GetAllInsurers()
    {
        return Ok(await _insurerService.GetAllInsurersAsync());
    }

    [HttpPut("{insurerId:long}")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<InsurerResponseDto>> UpdateInsurer(long insurerId, [FromBody] InsurerRequestDto request)
    {
        return Ok(await _insurerService.UpdateInsurerAsync(insurerId, request));
    }

    [HttpGet("email")]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<InsurerResponseDto>> GetInsurerByEmail([FromQuery] string email)
    {
        return Ok(await _insurerService.GetInsurerByEmailAsync(email));
    }

    [HttpDelete("{insurerId:long}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<InsurerResponseDto>> SoftDeleteInsurer(long insurerId)
    {
        return Ok(await _insurerService.SetDeletedAsync(insurerId, true));
    }

    [HttpPut("{insurerId:long}/restore")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<InsurerResponseDto>> RestoreInsurer(long insurerId)
    {
        return Ok(await _insurerService.SetDeletedAsync(insurerId, false));
    }
}
