using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HealthController : ControllerBase
    {
        [HttpGet]
        public IActionResult Get()
        {
            return Ok(new
            {
                status = "Healthy",
                message = "KrishiKavach API is running"
            });
        }
    }
}