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
    public class DonsController : ControllerBase
    {
        private readonly MongoDbService _mongoDb;

        public DonsController(MongoDbService mongoDb)
        {
            _mongoDb = mongoDb;
        }

        private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        private string GetUserRole() => User.FindFirstValue(ClaimTypes.Role)!;

        [HttpGet]
        public async Task<IActionResult> GetAllDons()
        {
            var role = GetUserRole();
            var userId = GetUserId();

            List<Don> dons;
            if (role == "Admin")
            {
                dons = await _mongoDb.Dons.Find(_ => true).ToListAsync();
            }
            else
            {
                dons = await _mongoDb.Dons.Find(d => d.UserId == userId).ToListAsync();
            }

            return Ok(dons);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetDon(string id)
        {
            var don = await _mongoDb.Dons.Find(d => d.Id == id).FirstOrDefaultAsync();
            if (don == null) return NotFound();

            var role = GetUserRole();
            var userId = GetUserId();

            if (role != "Admin" && don.UserId != userId)
                return Forbid();

            return Ok(don);
        }

        [HttpPost]
        public async Task<IActionResult> CreateDon([FromBody] Don don)
        {
            var userId = GetUserId();
            var userName = User.FindFirstValue("FirstName") + " " + User.FindFirstValue("LastName");

            don.UserId = userId;
            don.UserName = userName;
            don.Status = "Pending";
            don.CreatedAt = DateTime.UtcNow;
            don.UpdatedAt = DateTime.UtcNow;

            await _mongoDb.Dons.InsertOneAsync(don);
            return CreatedAtAction(nameof(GetDon), new { id = don.Id }, don);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateDon(string id, [FromBody] Don updatedDon)
        {
            var don = await _mongoDb.Dons.Find(d => d.Id == id).FirstOrDefaultAsync();
            if (don == null) return NotFound();

            var role = GetUserRole();
            var userId = GetUserId();

            if (role != "Admin" && don.UserId != userId)
                return Forbid();

            updatedDon.Id = id;
            updatedDon.UserId = don.UserId;
            updatedDon.UserName = don.UserName;
            updatedDon.UpdatedAt = DateTime.UtcNow;

            if (role != "Admin")
                updatedDon.Status = don.Status;

            await _mongoDb.Dons.ReplaceOneAsync(d => d.Id == id, updatedDon);
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDon(string id)
        {
            var don = await _mongoDb.Dons.Find(d => d.Id == id).FirstOrDefaultAsync();
            if (don == null) return NotFound();

            var role = GetUserRole();
            var userId = GetUserId();

            if (role != "Admin" && don.UserId != userId)
                return Forbid();

            await _mongoDb.Dons.DeleteOneAsync(d => d.Id == id);
            return NoContent();
        }
    }
}

