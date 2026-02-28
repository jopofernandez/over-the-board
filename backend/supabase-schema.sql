-- Ejecutá este script en Supabase: SQL Editor → New query → pegar → Run
-- Crea las tablas que usa el backend (mismo esquema que EnsureCreatedAsync).

CREATE TABLE IF NOT EXISTS "UserProfiles" (
    "Id" uuid NOT NULL PRIMARY KEY,
    "UserExternalId" text NOT NULL,
    "DisplayName" text NOT NULL,
    "City" text NOT NULL DEFAULT 'Greater Buenos Aires',
    "ChessHistory" text NOT NULL DEFAULT '',
    "Federation" text NOT NULL DEFAULT '',
    "TelegramChatId" text NOT NULL DEFAULT '',
    "ChessComRapid" integer NULL,
    "LichessRapid" integer NULL,
    "UpdatedAtUtc" timestamp with time zone NOT NULL
);

CREATE TABLE IF NOT EXISTS "PendingTelegramNotifications" (
    "Id" uuid NOT NULL PRIMARY KEY,
    "UserExternalId" text NOT NULL,
    "TelegramChatId" text NOT NULL,
    "Message" text NOT NULL,
    "CreatedAtUtc" timestamp with time zone NOT NULL,
    "Attempts" integer NOT NULL DEFAULT 0,
    "Delivered" boolean NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS "IX_UserProfiles_UserExternalId" ON "UserProfiles" ("UserExternalId");
CREATE INDEX IF NOT EXISTS "IX_PendingTelegramNotifications_UserExternalId" ON "PendingTelegramNotifications" ("UserExternalId");
