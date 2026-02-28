"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { setActivationFlag, trackProductEvent } from "@/lib/product-analytics";

type Opponent = {
  id: string;
  displayName: string;
  city: string;
  estimatedRapidRating: number;
  distanceKm: number;
};

type LocationState = "idle" | "requesting" | "ready" | "denied" | "unsupported" | "error";

export default function MatchPage() {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locationState, setLocationState] = useState<LocationState>("idle");
  const [results, setResults] = useState<Opponent[]>([]);
  const [distanceKm, setDistanceKm] = useState(12);
  const [inviteMessage, setInviteMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationState("unsupported");
      setError("Your browser does not support geolocation.");
      return;
    }

    setLocationState("requesting");
    setError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLocationState("ready");
        setActivationFlag("locationEnabled", true);
        trackProductEvent("location_permission_granted");
      },
      () => {
        setLocationState("denied");
        setActivationFlag("locationEnabled", false);
        trackProductEvent("location_permission_denied");
        setError("Location permission is required to find nearby players.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const search = async () => {
    if (!coords) {
      setError("Please enable location first.");
      return;
    }

    setLoading(true);
    setError("");
    setInviteMessage("");
    trackProductEvent("match_search_started");
    try {
      const data = await apiFetch<{ opponents: Opponent[] }>("/api/matches/search", {
        method: "POST",
        body: JSON.stringify({
          locationEnabled: true,
          latitude: coords.lat,
          longitude: coords.lng,
          maxDistanceKm: distanceKm
        })
      });
      setResults(data.opponents);
      if (data.opponents.length === 0) {
        trackProductEvent("match_search_empty");
      } else {
        trackProductEvent("match_search_succeeded", { results: data.opponents.length });
      }
    } catch (e) {
      trackProductEvent("match_search_failed");
      setError(getErrorMessage(e, "Could not search for opponents."));
    } finally {
      setLoading(false);
    }
  };

  const inviteToPlay = (opponent: Opponent) => {
    setInviteMessage(`Invite sent to ${opponent.displayName}. Share time and venue details to confirm the match.`);
    trackProductEvent("invite_clicked", { opponentId: opponent.id, rating: opponent.estimatedRapidRating });
  };

  return (
    <section className="grid gap-4">
      <Card className="max-w-2xl">
        <h2 className="mb-1 text-xl font-semibold">Nearby match search</h2>
        <p className="mb-4 text-sm text-slate-600">
          Turn on location, find compatible opponents, and send your first invite in under a minute.
        </p>
        <div className="grid gap-3">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
            <p className="font-medium text-slate-800">
              Location status:{" "}
              <span className="font-semibold">
                {locationState === "ready"
                  ? "Enabled"
                  : locationState === "requesting"
                    ? "Requesting..."
                    : locationState === "denied"
                      ? "Permission denied"
                      : locationState === "unsupported"
                        ? "Not supported"
                        : "Not enabled"}
              </span>
            </p>
            {coords && (
              <p className="mt-1 text-xs text-slate-600">
                Current position: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
              </p>
            )}
          </div>
          <Button variant="outline" onClick={requestLocation} disabled={locationState === "requesting"}>
            {locationState === "requesting" ? "Requesting location..." : "Enable location"}
          </Button>
          <label className="text-sm text-slate-700" htmlFor="maxDistance">
            Max distance: <span className="font-semibold">{distanceKm} km</span>
          </label>
          <input
            id="maxDistance"
            type="range"
            min={2}
            max={30}
            value={distanceKm}
            onChange={(e) => setDistanceKm(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
          <Button onClick={search} disabled={loading}>
            {loading ? "Searching..." : "Search nearby opponents"}
          </Button>
        </div>
        {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
        {inviteMessage && <p className="mt-3 text-sm text-emerald-700">{inviteMessage}</p>}
      </Card>

      <Card>
        <h3 className="mb-1 text-lg font-semibold">Nearby opponents</h3>
        <p className="mb-3 text-sm text-slate-600">Review compatibility and send an invite to start organizing the OTB game.</p>
        {results.length === 0 ? (
          <p className="text-sm text-slate-600">No opponents yet. Run a search.</p>
        ) : (
          <ul className="space-y-3">
            {results.map((opponent) => (
              <li key={opponent.id} className="rounded-lg border border-slate-200 p-4 text-sm shadow-sm">
                <p className="font-semibold text-slate-900">{opponent.displayName}</p>
                <p className="mt-1 text-slate-600">
                  {opponent.city} · Rapid {opponent.estimatedRapidRating} · {opponent.distanceKm.toFixed(1)} km away
                </p>
                <Button className="mt-3" onClick={() => inviteToPlay(opponent)}>
                  Invite to play
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}
