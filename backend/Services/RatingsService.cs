using System.Net.Http.Json;
using System.Text.Json.Serialization;
using OverTheBoard.Api.Models;

namespace OverTheBoard.Api.Services;

public interface IRatingsService
{
    Task<(bool Success, int? Rating, string Message)> FetchChessComRapidAsync(string username, CancellationToken cancellationToken);
    Task<(bool Success, int? Rating, string Message)> FetchLichessRapidAsync(string username, CancellationToken cancellationToken);
}

public sealed class RatingsService(IHttpClientFactory httpClientFactory) : IRatingsService
{
    public async Task<(bool Success, int? Rating, string Message)> FetchChessComRapidAsync(string username, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(username))
        {
            return (false, null, "Please provide a Chess.com username.");
        }

        using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        cts.CancelAfter(TimeSpan.FromSeconds(3));

        try
        {
            var client = httpClientFactory.CreateClient(nameof(RatingsService));
            var profile = await client.GetFromJsonAsync<ChessComStatsResponse>($"https://api.chess.com/pub/player/{username}/stats", cts.Token);
            var rating = profile?.ChessRapid?.Last?.Rating;
            return rating is null
                ? (false, null, "Rapid rating was not found for this Chess.com user.")
                : (true, rating, "Chess.com account linked.");
        }
        catch
        {
            return (false, null, "Could not link Chess.com account. Please verify the username and try again.");
        }
    }

    public async Task<(bool Success, int? Rating, string Message)> FetchLichessRapidAsync(string username, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(username))
        {
            return (false, null, "Please provide a Lichess username.");
        }

        using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        cts.CancelAfter(TimeSpan.FromSeconds(3));

        try
        {
            var client = httpClientFactory.CreateClient(nameof(RatingsService));
            var profile = await client.GetFromJsonAsync<LichessUserResponse>($"https://lichess.org/api/user/{username}", cts.Token);
            var rating = profile?.Perfs?.Rapid?.Rating;
            return rating is null
                ? (false, null, "Rapid rating was not found for this Lichess user.")
                : (true, rating, "Lichess account linked.");
        }
        catch
        {
            return (false, null, "Could not link Lichess account. Please verify the username and try again.");
        }
    }
}

public sealed class ChessComStatsResponse
{
    [JsonPropertyName("chess_rapid")]
    public ChessComRapidStats? ChessRapid { get; set; }
}

public sealed class ChessComRapidStats
{
    public ChessComLastStats? Last { get; set; }
}

public sealed class ChessComLastStats
{
    public int Rating { get; set; }
}

public sealed class LichessUserResponse
{
    [JsonPropertyName("perfs")]
    public LichessPerfs? Perfs { get; set; }
}

public sealed class LichessPerfs
{
    public LichessRapid? Rapid { get; set; }
}

public sealed class LichessRapid
{
    public int Rating { get; set; }
}
