"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { setActivationFlag } from "@/lib/product-analytics";

type RequestType = "telegram-link" | "telegram-test" | "notify-offline" | "chesscom-link" | "lichess-link";

export default function SettingsPage() {
  const [telegramChatId, setTelegramChatId] = useState("");
  const [chessComUsername, setChessComUsername] = useState("");
  const [lichessUsername, setLichessUsername] = useState("");
  const [telegramStatus, setTelegramStatus] = useState("Not linked");
  const [ratingsStatus, setRatingsStatus] = useState("No rating providers linked yet.");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loadingAction, setLoadingAction] = useState<RequestType | "">("");

  const run = async (path: string, payload: object, action: RequestType) => {
    setLoadingAction(action);
    setError("");
    setStatus("");
    try {
      const data = await apiFetch<{ message: string }>(path, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setStatus(data.message);
      if (action === "telegram-link") {
        setActivationFlag("telegramLinked", true);
        setTelegramStatus("Linked");
      }
      if (action === "chesscom-link" || action === "lichess-link") {
        setRatingsStatus(data.message);
      }
    } catch (e) {
      setError(getErrorMessage(e, "Request failed."));
    } finally {
      setLoadingAction("");
    }
  };

  return (
    <section className="grid gap-4 md:grid-cols-2">
      <Card>
        <h2 className="mb-1 text-lg font-semibold">Telegram</h2>
        <p className="mb-2 text-sm text-slate-600">Status: {telegramStatus}</p>
        <div className="grid gap-3">
          <Input placeholder="Telegram chat ID" value={telegramChatId} onChange={(e) => setTelegramChatId(e.target.value)} />
          <Button
            onClick={() => run("/api/telegram/link", { telegramChatId }, "telegram-link")}
            disabled={loadingAction === "telegram-link"}
          >
            {loadingAction === "telegram-link" ? "Linking..." : "Link Telegram account"}
          </Button>
          <Button
            variant="outline"
            onClick={() => run("/api/telegram/test", {}, "telegram-test")}
            disabled={loadingAction === "telegram-test"}
          >
            {loadingAction === "telegram-test" ? "Sending..." : "Send test notification"}
          </Button>
          <Button
            variant="outline"
            onClick={() => run("/api/matches/notify", { userOffline: true }, "notify-offline")}
            disabled={loadingAction === "notify-offline"}
          >
            {loadingAction === "notify-offline" ? "Queueing..." : "Queue notification (offline simulation)"}
          </Button>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 text-lg font-semibold">Chess Ratings</h2>
        <p className="mb-2 text-sm text-slate-600">{ratingsStatus}</p>
        <div className="grid gap-3">
          <Input placeholder="Chess.com username" value={chessComUsername} onChange={(e) => setChessComUsername(e.target.value)} />
          <Button
            onClick={() => run("/api/ratings/chesscom/link", { username: chessComUsername }, "chesscom-link")}
            disabled={loadingAction === "chesscom-link"}
          >
            {loadingAction === "chesscom-link" ? "Linking..." : "Link Chess.com"}
          </Button>
          <Input placeholder="Lichess username" value={lichessUsername} onChange={(e) => setLichessUsername(e.target.value)} />
          <Button
            onClick={() => run("/api/ratings/lichess/link", { username: lichessUsername }, "lichess-link")}
            disabled={loadingAction === "lichess-link"}
          >
            {loadingAction === "lichess-link" ? "Linking..." : "Link Lichess"}
          </Button>
        </div>
      </Card>

      {(status || error) && (
        <Card className="md:col-span-2">
          {status && <p className="text-sm text-emerald-700">{status}</p>}
          {error && <p className="text-sm text-rose-700">{error}</p>}
        </Card>
      )}
    </section>
  );
}
