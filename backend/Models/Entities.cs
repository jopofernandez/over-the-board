namespace OverTheBoard.Api.Models;

public sealed class UserProfile
{
    public Guid Id { get; set; }
    public string UserExternalId { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string City { get; set; } = "Greater Buenos Aires";
    public string ChessHistory { get; set; } = string.Empty;
    public string Federation { get; set; } = string.Empty;
    public string TelegramChatId { get; set; } = string.Empty;
    public int? ChessComRapid { get; set; }
    public int? LichessRapid { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class PendingTelegramNotification
{
    public Guid Id { get; set; }
    public string UserExternalId { get; set; } = string.Empty;
    public string TelegramChatId { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTimeOffset CreatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
    public int Attempts { get; set; }
    public bool Delivered { get; set; }
}
