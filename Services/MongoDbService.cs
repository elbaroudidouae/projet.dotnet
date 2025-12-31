using MongoDB.Bson;
using MongoDB.Driver;
using SolidariteLife.Models;

namespace SolidariteLife.Services
{
    public class MongoDbService
    {
        private readonly IMongoDatabase _database;
        private readonly ILogger<MongoDbService> _logger;

        public MongoDbService(IConfiguration configuration, ILogger<MongoDbService> logger)
        {
            _logger = logger;
            var connectionString = configuration["MongoDbSettings:ConnectionString"];
            var databaseName = configuration["MongoDbSettings:DatabaseName"];
            
            try
            {
                _logger.LogInformation("Tentative de connexion à MongoDB...");
                var client = new MongoClient(connectionString);
                _database = client.GetDatabase(databaseName);
                
                // Test de connexion
                client.GetDatabase("admin").RunCommand<BsonDocument>(new BsonDocument("ping", 1));
                _logger.LogInformation("✅ Connexion MongoDB réussie !");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "❌ Erreur de connexion MongoDB");
                _logger.LogError("Vérifiez que MongoDB est démarré et que la connection string est correcte dans appsettings.json");
                _logger.LogError($"Connection string utilisée: {connectionString?.Replace("mongodb+srv://", "mongodb+srv://***").Replace("@", "***@")}");
                throw new Exception($"Impossible de se connecter à MongoDB. Vérifiez votre configuration. Détails: {ex.Message}", ex);
            }
        }

        public IMongoCollection<User> Users => _database.GetCollection<User>("Users");
        public IMongoCollection<Don> Dons => _database.GetCollection<Don>("Dons");
        public IMongoCollection<Event> Events => _database.GetCollection<Event>("Events");
        public IMongoCollection<Message> Messages => _database.GetCollection<Message>("Messages");
    }
}

