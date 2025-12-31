using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using SolidariteLife.Models;
using SolidariteLife.Services;
using System.Security.Claims;

namespace SolidariteLife.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProfileController : ControllerBase
    {
        private readonly MongoDbService _mongoDb;

        public ProfileController(MongoDbService mongoDb)
        {
            _mongoDb = mongoDb;
        }

        private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

        [HttpGet]
        public async Task<IActionResult> GetProfile()
        {
            var userId = GetUserId();
            var user = await _mongoDb.Users.Find(u => u.Id == userId).FirstOrDefaultAsync();
            if (user == null) return NotFound();

            var dons = await _mongoDb.Dons.Find(d => d.UserId == userId).ToListAsync();
            var events = await _mongoDb.Events.Find(e => e.RegisteredUsers.Contains(userId)).ToListAsync();

            return Ok(new
            {
                User = new
                {
                    user.Id,
                    user.Email,
                    user.FirstName,
                    user.LastName,
                    user.Phone,
                    user.Role,
                    user.CreatedAt
                },
                Dons = dons,
                Events = events
            });
        }
    }
}

