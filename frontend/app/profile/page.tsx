"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { setActivationFlag, trackProductEvent } from "@/lib/product-analytics";

type ProfileForm = {
  displayName: string;
  city: string;
  chessHistory: string;
  federation: string;
  telegramChatId: string;
};

export default function ProfilePage() {
  const [form, setForm] = useState<ProfileForm>({
    displayName: "",
    city: "Greater Buenos Aires",
    chessHistory: "",
    federation: "",
    telegramChatId: ""
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ProfileForm, string>>>({});
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const errors: Partial<Record<keyof ProfileForm, string>> = {};
    if (!form.displayName.trim()) {
      errors.displayName = "Display name is required.";
    }
    if (!form.city.trim()) {
      errors.city = "City is required.";
    }
    if (!form.chessHistory.trim()) {
      errors.chessHistory = "Chess history is required.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onSave = async () => {
    if (!validate()) {
      setError("Please complete the required fields to continue.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    try {
      const data = await apiFetch<{ message: string }>("/api/profile", {
        method: "POST",
        body: JSON.stringify(form)
      });
      setActivationFlag("profileComplete", true);
      trackProductEvent("profile_saved", { hasTelegram: Boolean(form.telegramChatId.trim()) });
      setMessage(data.message);
    } catch (e) {
      setError(getErrorMessage(e, "Could not save your profile."));
    } finally {
      setLoading(false);
    }
  };

  const onFieldChange = (key: keyof ProfileForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: "" }));
  };

  return (
    <Card className="max-w-2xl">
      <h2 className="mb-1 text-xl font-semibold">Profile</h2>
      <p className="mb-4 text-sm text-slate-600">
        Complete your profile to unlock better nearby recommendations and faster match acceptance.
      </p>
      <div className="grid gap-3">
        <div>
          <Input placeholder="Display name" value={form.displayName} onChange={(e) => onFieldChange("displayName", e.target.value)} />
          {fieldErrors.displayName && <p className="mt-1 text-xs text-rose-700">{fieldErrors.displayName}</p>}
        </div>
        <div>
          <Input placeholder="City" value={form.city} onChange={(e) => onFieldChange("city", e.target.value)} />
          {fieldErrors.city && <p className="mt-1 text-xs text-rose-700">{fieldErrors.city}</p>}
        </div>
        <div>
          <Input
            placeholder="Chess history summary"
            value={form.chessHistory}
            onChange={(e) => onFieldChange("chessHistory", e.target.value)}
          />
          {fieldErrors.chessHistory && <p className="mt-1 text-xs text-rose-700">{fieldErrors.chessHistory}</p>}
        </div>
        <Input
          placeholder="Federation (optional)"
          value={form.federation}
          onChange={(e) => onFieldChange("federation", e.target.value)}
        />
        <Input
          placeholder="Telegram chat ID (optional)"
          value={form.telegramChatId}
          onChange={(e) => onFieldChange("telegramChatId", e.target.value)}
        />
        <Button onClick={onSave} disabled={loading} className="sm:w-fit">
          {loading ? "Saving..." : "Save profile"}
        </Button>
      </div>
      {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
      {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
      {message && (
        <Link href="/match" className="mt-3 inline-flex text-sm font-medium text-blue-700 hover:text-blue-800">
          Continue to nearby match search
        </Link>
      )}
    </Card>
  );
}
