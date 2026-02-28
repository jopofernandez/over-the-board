using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using OverTheBoard.Api.Data;
using OverTheBoard.Api.Models;
using OverTheBoard.Api.Services;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls("http://localhost:5099");

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpClient();
builder.Services.AddCors(options =>
{
    options.AddPolicy("frontend", policy =>
        policy.WithOrigins("http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials());
});

var googleClientId = builder.Configuration["Authentication:Google:ClientId"];
var authBuilder = builder.Services.AddAuthentication(options =>
    {
        options.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = !string.IsNullOrEmpty(googleClientId)
            ? GoogleDefaults.AuthenticationScheme
            : CookieAuthenticationDefaults.AuthenticationScheme;
    })
    .AddCookie();

if (!string.IsNullOrEmpty(googleClientId))
{
    authBuilder.AddGoogle(options =>
    {
        options.ClientId = googleClientId;
        options.ClientSecret = builder.Configuration["Authentication:Google:ClientSecret"] ?? "";
    });
}

builder.Services.AddAuthorization();

builder.Services.AddDbContext<AppDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("Supabase")
        ?? throw new InvalidOperationException("Connection string 'Supabase' was not found.");

    options.UseNpgsql(connectionString, npgsqlOptions =>
    {
        npgsqlOptions.EnableRetryOnFailure();
    });
});

builder.Services.AddScoped<ITelegramService, TelegramService>();
builder.Services.AddScoped<IMatchingService, MatchingService>();
builder.Services.AddScoped<IRatingsService, RatingsService>();
// Worker desactivado hasta que la conexión a Supabase funcione (evita MissingMethodException en runtime)
// builder.Services.AddHostedService<QueuedNotificationWorker>();

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();
// Solo redirigir a HTTPS si hay puerto HTTPS configurado (evita el warning en desarrollo)
if (app.Environment.IsProduction())
    app.UseHttpsRedirection();
app.UseCors("frontend");
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/", () => Results.Redirect("/swagger"));
app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

app.MapGet("/api/auth/google/login", [AllowAnonymous] () =>
    Results.Challenge(new() { RedirectUri = "/api/auth/me" }, [GoogleDefaults.AuthenticationScheme]));

app.MapGet("/api/auth/me", (HttpContext context) =>
{
    if (!context.User.Identity?.IsAuthenticated ?? true)
    {
        return Results.Ok(new { isAuthenticated = false });
    }

    return Results.Ok(new
    {
        isAuthenticated = true,
        name = context.User.Identity?.Name ?? "User",
        userExternalId = ResolveUserId(context)
    });
});

app.MapPost("/api/profile", async (SaveProfileRequest request, AppDbContext dbContext, HttpContext context, CancellationToken cancellationToken) =>
{
    var missing = new List<string>();
    if (string.IsNullOrWhiteSpace(request.DisplayName)) missing.Add("displayName");
    if (string.IsNullOrWhiteSpace(request.City)) missing.Add("city");
    if (string.IsNullOrWhiteSpace(request.ChessHistory)) missing.Add("chessHistory");

    if (missing.Count > 0)
    {
        return Results.BadRequest(new { message = $"Please complete required fields: {string.Join(", ", missing)}." });
    }

    using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
    timeout.CancelAfter(TimeSpan.FromSeconds(3));

    var userExternalId = ResolveUserId(context);
    var profile = await dbContext.UserProfiles.FirstOrDefaultAsync(p => p.UserExternalId == userExternalId, timeout.Token);

    if (profile is null)
    {
        profile = new UserProfile
        {
            Id = Guid.NewGuid(),
            UserExternalId = userExternalId
        };
        dbContext.UserProfiles.Add(profile);
    }

    profile.DisplayName = request.DisplayName.Trim();
    profile.City = request.City.Trim();
    profile.ChessHistory = request.ChessHistory.Trim();
    profile.Federation = request.Federation.Trim();
    profile.TelegramChatId = request.TelegramChatId.Trim();
    profile.UpdatedAtUtc = DateTimeOffset.UtcNow;

    await dbContext.SaveChangesAsync(timeout.Token);
    return Results.Ok(new { message = "Profile updated successfully." });
});

app.MapPost("/api/matches/search", async (MatchSearchRequest request, IMatchingService matchingService, CancellationToken cancellationToken) =>
{
    if (!request.LocationEnabled)
    {
        return Results.BadRequest(new { message = "Please enable location services to search for nearby opponents." });
    }

    var opponents = await matchingService.SearchNearbyAsync(request.Latitude, request.Longitude, request.MaxDistanceKm, cancellationToken);
    return Results.Ok(new { opponents });
});

app.MapPost("/api/telegram/link", async (TelegramLinkRequest request, AppDbContext dbContext, HttpContext context, CancellationToken cancellationToken) =>
{
    if (string.IsNullOrWhiteSpace(request.TelegramChatId))
    {
        return Results.BadRequest(new { message = "Telegram chat ID is required." });
    }

    var userExternalId = ResolveUserId(context);
    var profile = await dbContext.UserProfiles.FirstOrDefaultAsync(p => p.UserExternalId == userExternalId, cancellationToken);
    if (profile is null)
    {
        profile = new UserProfile
        {
            Id = Guid.NewGuid(),
            UserExternalId = userExternalId,
            DisplayName = "Player",
            ChessHistory = "New player",
            City = "Greater Buenos Aires"
        };
        dbContext.UserProfiles.Add(profile);
    }

    profile.TelegramChatId = request.TelegramChatId.Trim();
    profile.UpdatedAtUtc = DateTimeOffset.UtcNow;
    await dbContext.SaveChangesAsync(cancellationToken);
    return Results.Ok(new { message = "Telegram account linked successfully." });
});

app.MapPost("/api/telegram/test", async (ITelegramService telegramService, HttpContext context, CancellationToken cancellationToken) =>
{
    var result = await telegramService.SendTestMessageAsync(ResolveUserId(context), cancellationToken);
    return result.Success
        ? Results.Ok(new { message = result.Message })
        : Results.BadRequest(new { message = result.Message });
});

app.MapPost("/api/matches/notify", async (NotifyMatchRequest request, ITelegramService telegramService, HttpContext context, CancellationToken cancellationToken) =>
{
    var result = await telegramService.SendMatchNotificationAsync(
        ResolveUserId(context),
        request.Message ?? "A compatible nearby match was found. Open Over The Board to accept the challenge.",
        userOffline: request.UserOffline,
        cancellationToken);

    return result.Success
        ? Results.Ok(new { message = result.Message })
        : Results.BadRequest(new { message = result.Message });
});

app.MapPost("/api/ratings/chesscom/link", async (LinkRatingAccountRequest request, AppDbContext dbContext, IRatingsService ratingsService, HttpContext context, CancellationToken cancellationToken) =>
{
    var result = await ratingsService.FetchChessComRapidAsync(request.Username, cancellationToken);
    if (!result.Success)
    {
        return Results.BadRequest(new { message = result.Message });
    }

    var userExternalId = ResolveUserId(context);
    var profile = await EnsureProfileAsync(userExternalId, dbContext, cancellationToken);
    profile.ChessComRapid = result.Rating;
    profile.UpdatedAtUtc = DateTimeOffset.UtcNow;
    await dbContext.SaveChangesAsync(cancellationToken);
    return Results.Ok(new { message = $"Chess.com linked. Rapid rating: {result.Rating}" });
});

app.MapPost("/api/ratings/lichess/link", async (LinkRatingAccountRequest request, AppDbContext dbContext, IRatingsService ratingsService, HttpContext context, CancellationToken cancellationToken) =>
{
    var result = await ratingsService.FetchLichessRapidAsync(request.Username, cancellationToken);
    if (!result.Success)
    {
        return Results.BadRequest(new { message = result.Message });
    }

    var userExternalId = ResolveUserId(context);
    var profile = await EnsureProfileAsync(userExternalId, dbContext, cancellationToken);
    profile.LichessRapid = result.Rating;
    profile.UpdatedAtUtc = DateTimeOffset.UtcNow;
    await dbContext.SaveChangesAsync(cancellationToken);
    return Results.Ok(new { message = $"Lichess linked. Rapid rating: {result.Rating}" });
});

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    try
    {
        await db.Database.EnsureCreatedAsync();
    }
    catch (Exception ex)
    {
        logger.LogWarning(ex, "No se pudo conectar o crear la base de datos. La API arrancará igual. Crea las tablas desde Supabase SQL Editor si es necesario.");
    }
}

app.Run();

static string ResolveUserId(HttpContext context)
{
    var fromHeader = context.Request.Headers["X-User-Id"].ToString();
    if (!string.IsNullOrWhiteSpace(fromHeader))
    {
        return fromHeader;
    }

    return context.User.Identity?.IsAuthenticated == true
        ? context.User.FindFirst("sub")?.Value ?? context.User.Identity?.Name ?? "oauth-user"
        : "mock-user";
}

static async Task<UserProfile> EnsureProfileAsync(string userExternalId, AppDbContext dbContext, CancellationToken cancellationToken)
{
    var profile = await dbContext.UserProfiles.FirstOrDefaultAsync(p => p.UserExternalId == userExternalId, cancellationToken);
    if (profile is not null)
    {
        return profile;
    }

    profile = new UserProfile
    {
        Id = Guid.NewGuid(),
        UserExternalId = userExternalId,
        DisplayName = "Player",
        ChessHistory = "New player",
        City = "Greater Buenos Aires"
    };
    dbContext.UserProfiles.Add(profile);
    return profile;
}
