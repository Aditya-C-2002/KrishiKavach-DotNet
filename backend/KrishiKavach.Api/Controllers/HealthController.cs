using KrishiKavach.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly AppDbContext _db;

    public HealthController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new { status = "Healthy", message = "KrishiKavach API is running" });
    }

    [HttpGet("db")]
    public async Task<IActionResult> CheckDatabase()
    {
        var users = await _db.Users
            .Select(u => new { u.UserId, u.Role, u.Enabled, u.Deleted })
            .ToListAsync();

        var farmerCount = await _db.Farmers.CountAsync(f => !f.Deleted);
        var insurerCount = await _db.Insurers.CountAsync(i => !i.Deleted);
        var inspectorCount = await _db.Inspectors.CountAsync(i => !i.Deleted);

        return Ok(new
        {
            status = "Connected",
            database = "sci",
            userCount = users.Count,
            farmerCount,
            insurerCount,
            inspectorCount,
            roles = users.Select(u => u.Role.ToString())
        });
    }
}