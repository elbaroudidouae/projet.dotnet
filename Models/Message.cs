using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace SolidariteLife.Models
{
    public class Message
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        [BsonElement("userId")]
        public string UserId { get; set; } = string.Empty;

        [BsonElement("userName")]
        public string UserName { get; set; } = string.Empty;

        [BsonElement("userEmail")]
        public string UserEmail { get; set; } = string.Empty;

        [BsonElement("subject")]
        public string Subject { get; set; } = string.Empty;

        [BsonElement("content")]
        public string Content { get; set; } = string.Empty;

        [BsonElement("status")]
        public string Status { get; set; } = "Unread";

        [BsonElement("reply")]
        public string? Reply { get; set; }

        [BsonElement("repliedBy")]
        public string? RepliedBy { get; set; }

        [BsonElement("repliedAt")]
        public DateTime? RepliedAt { get; set; }

        [BsonElement("createdAt")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}

