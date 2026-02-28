namespace OverTheBoard.Api.Models;

public sealed class SaveProfileRequest
{
    public string DisplayName { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string ChessHistory { get; set; } = string.Empty;
    public string Federation { get; set; } = string.Empty;
    public string TelegramChatId { get; set; } = string.Empty;
}

public sealed class MatchSearchRequest
{
    public bool LocationEnabled { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public double MaxDistanceKm { get; set; } = 10;
}

public sealed class TelegramLinkRequest
{
    public string TelegramChatId { get; set; } = string.Empty;
}

public sealed class LinkRatingAccountRequest
{
    public string Username { get; set; } = string.Empty;
}

public sealed class NotifyMatchRequest
{
    public bool UserOffline { get; set; }
    public string? Message { get; set; }
}
