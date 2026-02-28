using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using OverTheBoard.Api.Data;
using OverTheBoard.Api.Models;

namespace OverTheBoard.Api.Services;

public interface ITelegramService
{
    Task<(bool Success, string Message)> SendMatchNotificationAsync(string userExternalId, string text, bool userOffline, CancellationToken cancellationToken);
    Task<(bool Success, string Message)> SendTestMessageAsync(string userExternalId, CancellationToken cancellationToken);
}

public sealed class TelegramService(
    IConfiguration configuration,
    IHttpClientFactory httpClientFactory,
    AppDbContext dbContext,
    ILogger<TelegramService> logger) : ITelegramService
{
    private readonly string _botToken = configuration["Telegram:BotToken"] ?? string.Empty;

    public async Task<(bool Success, string Message)> SendMatchNotificationAsync(string userExternalId, string text, bool userOffline, CancellationToken cancellationToken)
    {
        var profile = await dbContext.UserProfiles.FirstOrDefaultAsync(p => p.UserExternalId == userExternalId, cancellationToken);
        if (profile is null || string.IsNullOrWhiteSpace(profile.TelegramChatId))
        {
            return (false, "Telegram account is not linked.");
        }

        if (userOffline)
        {
            dbContext.PendingTelegramNotifications.Add(new PendingTelegramNotification
            {
                Id = Guid.NewGuid(),
                UserExternalId = userExternalId,
                TelegramChatId = profile.TelegramChatId,
                Message = text
            });
            await dbContext.SaveChangesAsync(cancellationToken);
            return (true, "User is offline. Notification was queued.");
        }

        var sent = await SendTelegramAsync(profile.TelegramChatId, text, cancellationToken);
        if (!sent)
        {
            return (false, "Notification failed. Please check your Telegram settings.");
        }

        return (true, "Notification sent successfully.");
    }

    public async Task<(bool Success, string Message)> SendTestMessageAsync(string userExternalId, CancellationToken cancellationToken)
    {
        return await SendMatchNotificationAsync(userExternalId, "Test notification from Over The Board.", false, cancellationToken);
    }

    private async Task<bool> SendTelegramAsync(string chatId, string text, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(_botToken))
        {
            logger.LogWarning("Telegram bot token is missing.");
            return false;
        }

        using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        cts.CancelAfter(TimeSpan.FromSeconds(2));

        var client = httpClientFactory.CreateClient(nameof(TelegramService));
        var response = await client.PostAsJsonAsync(
            $"https://api.telegram.org/bot{_botToken}/sendMessage",
            new { chat_id = chatId, text },
            cts.Token);

        return response.IsSuccessStatusCode;
    }
}
