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
    public class MessagesController : ControllerBase
    {
        private readonly MongoDbService _mongoDb;

        public MessagesController(MongoDbService mongoDb)
        {
            _mongoDb = mongoDb;
        }

        private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        private string GetUserRole() => User.FindFirstValue(ClaimTypes.Role)!;
        private string GetUserEmail() => User.FindFirstValue(ClaimTypes.Email)!;
        private string GetUserName() => User.FindFirstValue("FirstName") + " " + User.FindFirstValue("LastName");

        [HttpGet]
        public async Task<IActionResult> GetMessages()
        {
            var role = GetUserRole();
            var userId = GetUserId();

            List<Message> messages;
            if (role == "Admin")
            {
                messages = await _mongoDb.Messages.Find(_ => true).ToListAsync();
            }
            else
            {
                messages = await _mongoDb.Messages.Find(m => m.UserId == userId).ToListAsync();
            }

            return Ok(messages);
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> SendMessage([FromBody] Message message)
        {
            message.UserId = GetUserId();
            message.UserName = GetUserName();
            message.UserEmail = GetUserEmail();
            message.Status = "Unread";
            message.CreatedAt = DateTime.UtcNow;

            await _mongoDb.Messages.InsertOneAsync(message);
            return CreatedAtAction(nameof(GetMessages), message);
        }

        [HttpPost("{id}/reply")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ReplyToMessage(string id, [FromBody] string reply)
        {
            var message = await _mongoDb.Messages.Find(m => m.Id == id).FirstOrDefaultAsync();
            if (message == null) return NotFound();

            if (message.UserId == GetUserId())
                return BadRequest(new { message = "Vous ne pouvez pas répondre à votre propre message." });

            if (!string.IsNullOrEmpty(message.Reply))
                return BadRequest(new { message = "Se message a déjà reçu une réponse par un autre administrateur." });

            message.Reply = reply;
            message.RepliedBy = GetUserId();
            message.RepliedAt = DateTime.UtcNow;
            message.Status = "Replied";

            await _mongoDb.Messages.ReplaceOneAsync(m => m.Id == id, message);
            return Ok(new { message = "Réponse envoyée" });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteMessage(string id)
        {
            var message = await _mongoDb.Messages.Find(m => m.Id == id).FirstOrDefaultAsync();
            if (message == null) return NotFound();

            var userId = GetUserId();
            var role = GetUserRole();

            // Allow delete if: User is Admin OR User is the creator of the message
            if (role != "Admin" && message.UserId != userId)
            {
                return Forbid();
            }

            await _mongoDb.Messages.DeleteOneAsync(m => m.Id == id);
            return Ok(new { message = "Message supprimé" });
        }
    }
}

