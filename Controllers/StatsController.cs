using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using SolidariteLife.Services;
using System.Security.Claims;

namespace SolidariteLife.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class StatsController : ControllerBase
    {
        private readonly MongoDbService _mongoDb;

        public StatsController(MongoDbService mongoDb)
        {
            _mongoDb = mongoDb;
        }

        [HttpGet]
        public async Task<IActionResult> GetStats()
        {
            var totalDons = await _mongoDb.Dons.CountDocumentsAsync(_ => true);
            var totalEvents = await _mongoDb.Events.CountDocumentsAsync(_ => true);
            var totalUsers = await _mongoDb.Users.CountDocumentsAsync(_ => true);

            return Ok(new
            {
                TotalDons = totalDons,
                TotalEvents = totalEvents,
                TotalUsers = totalUsers
            });
        }
    }
}

