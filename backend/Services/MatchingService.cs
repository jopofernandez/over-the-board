namespace OverTheBoard.Api.Services;

public sealed record NearbyOpponent(string Id, string DisplayName, string City, int EstimatedRapidRating, double DistanceKm);

public interface IMatchingService
{
    Task<IReadOnlyList<NearbyOpponent>> SearchNearbyAsync(double latitude, double longitude, double maxDistanceKm, CancellationToken cancellationToken);
}

public sealed class MatchingService : IMatchingService
{
    private static readonly IReadOnlyList<NearbyOpponent> Seed =
    [
        new("1", "Matias R.", "Palermo", 1670, 2.4),
        new("2", "Carla M.", "Belgrano", 1815, 4.2),
        new("3", "Tomas A.", "Caballito", 1540, 5.1),
        new("4", "Julia F.", "San Isidro", 1735, 11.3)
    ];

    public async Task<IReadOnlyList<NearbyOpponent>> SearchNearbyAsync(double latitude, double longitude, double maxDistanceKm, CancellationToken cancellationToken)
    {
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        cts.CancelAfter(TimeSpan.FromSeconds(2));
        await Task.Delay(250, cts.Token);

        return Seed.Where(x => x.DistanceKm <= maxDistanceKm).ToList();
    }
}
