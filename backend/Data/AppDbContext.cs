using Microsoft.EntityFrameworkCore;
using OverTheBoard.Api.Models;

namespace OverTheBoard.Api.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<UserProfile> UserProfiles => Set<UserProfile>();
    public DbSet<PendingTelegramNotification> PendingTelegramNotifications => Set<PendingTelegramNotification>();
}
