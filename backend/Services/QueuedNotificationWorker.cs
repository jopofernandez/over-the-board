using Microsoft.EntityFrameworkCore;
using OverTheBoard.Api.Data;

namespace OverTheBoard.Api.Services;

public sealed class QueuedNotificationWorker(IServiceScopeFactory scopeFactory, ILogger<QueuedNotificationWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = scopeFactory.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                var telegram = scope.ServiceProvider.GetRequiredService<ITelegramService>();

                var pending = await db.PendingTelegramNotifications
                    .Where(n => !n.Delivered && n.Attempts < 3)
                    .OrderBy(n => n.CreatedAtUtc)
                    .Take(20)
                    .ToListAsync(stoppingToken);

                foreach (var item in pending)
                {
                    var result = await telegram.SendMatchNotificationAsync(item.UserExternalId, item.Message, false, stoppingToken);
                    item.Attempts++;
                    item.Delivered = result.Success;
                }

                if (pending.Count > 0)
                {
                    await db.SaveChangesAsync(stoppingToken);
                }
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Queued notification worker failed.");
            }

            await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);
        }
    }
}
