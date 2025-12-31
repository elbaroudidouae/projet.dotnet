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
    public class EventsController : ControllerBase
    {
        private readonly MongoDbService _mongoDb;

        public EventsController(MongoDbService mongoDb)
        {
            _mongoDb = mongoDb;
        }

        private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        private string GetUserRole() => User.FindFirstValue(ClaimTypes.Role)!;

        [HttpGet]
        public async Task<IActionResult> GetAllEvents()
        {
            var events = await _mongoDb.Events.Find(_ => true).ToListAsync();
            return Ok(events);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetEvent(string id)
        {
            var eventItem = await _mongoDb.Events.Find(e => e.Id == id).FirstOrDefaultAsync();
            if (eventItem == null) return NotFound();
            return Ok(eventItem);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateEvent([FromBody] Event eventItem)
        {
            eventItem.CreatedBy = GetUserId();
            eventItem.RegisteredUsers = new List<string>();
            eventItem.Status = "Active";
            eventItem.CreatedAt = DateTime.UtcNow;
            eventItem.UpdatedAt = DateTime.UtcNow;

            await _mongoDb.Events.InsertOneAsync(eventItem);
            return CreatedAtAction(nameof(GetEvent), new { id = eventItem.Id }, eventItem);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateEvent(string id, [FromBody] Event updatedEvent)
        {
            var eventItem = await _mongoDb.Events.Find(e => e.Id == id).FirstOrDefaultAsync();
            if (eventItem == null) return NotFound();

            updatedEvent.Id = id;
            updatedEvent.CreatedBy = eventItem.CreatedBy;
            updatedEvent.RegisteredUsers = eventItem.RegisteredUsers;
            updatedEvent.UpdatedAt = DateTime.UtcNow;

            await _mongoDb.Events.ReplaceOneAsync(e => e.Id == id, updatedEvent);
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteEvent(string id)
        {
            var result = await _mongoDb.Events.DeleteOneAsync(e => e.Id == id);
            if (result.DeletedCount == 0) return NotFound();
            return NoContent();
        }

        [HttpPost("{id}/register")]
        public async Task<IActionResult> RegisterToEvent(string id)
        {
            var eventItem = await _mongoDb.Events.Find(e => e.Id == id).FirstOrDefaultAsync();
            if (eventItem == null) return NotFound();

            var userId = GetUserId();

            if (eventItem.RegisteredUsers.Contains(userId))
                return BadRequest(new { message = "Déjà inscrit à cet événement" });

            if (eventItem.RegisteredUsers.Count >= eventItem.MaxParticipants)
                return BadRequest(new { message = "Événement complet" });

            eventItem.RegisteredUsers.Add(userId);
            eventItem.UpdatedAt = DateTime.UtcNow;

            await _mongoDb.Events.ReplaceOneAsync(e => e.Id == id, eventItem);
            return Ok(new { message = "Inscription réussie" });
        }

        [HttpPost("{id}/unregister")]
        public async Task<IActionResult> UnregisterFromEvent(string id)
        {
            var eventItem = await _mongoDb.Events.Find(e => e.Id == id).FirstOrDefaultAsync();
            if (eventItem == null) return NotFound();

            var userId = GetUserId();

            if (!eventItem.RegisteredUsers.Contains(userId))
                return BadRequest(new { message = "Non inscrit à cet événement" });

            eventItem.RegisteredUsers.Remove(userId);
            eventItem.UpdatedAt = DateTime.UtcNow;

            await _mongoDb.Events.ReplaceOneAsync(e => e.Id == id, eventItem);
            return Ok(new { message = "Désinscription réussie" });
        }
    }
}

