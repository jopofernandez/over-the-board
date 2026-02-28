"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { readActivationState } from "@/lib/product-analytics";

type ActivationItem = {
  label: string;
  done: boolean;
};

export default function HomePage() {
  const [activationItems, setActivationItems] = useState<ActivationItem[]>([
    { label: "Complete your profile", done: false },
    { label: "Enable location and search nearby players", done: false },
    { label: "Link Telegram for faster match alerts (optional)", done: false }
  ]);

  useEffect(() => {
    const state = readActivationState();
    setActivationItems([
      { label: "Complete your profile", done: state.profileComplete },
      { label: "Enable location and search nearby players", done: state.locationEnabled },
      { label: "Link Telegram for faster match alerts (optional)", done: state.telegramLinked }
    ]);
  }, []);

  const completedCount = useMemo(() => activationItems.filter((item) => item.done).length, [activationItems]);
  const progress = Math.round((completedCount / activationItems.length) * 100);

  return (
    <section className="grid gap-6 md:grid-cols-[1.5fr_1fr]">
      <Card className="shadow-md">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-blue-700">Activation flow</p>
        <h2 className="text-2xl font-semibold text-slate-900">Get your first over-the-board match today</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          Complete the quick setup and we will help you find a nearby opponent with similar strength.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/profile"
            className="inline-flex items-center justify-center rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-500"
          >
            Complete profile
          </Link>
          <Link
            href="/match"
            className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
          >
            Find a nearby match
          </Link>
        </div>
        <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-medium text-slate-800">Progress</p>
            <p className="text-sm text-slate-600">
              {completedCount}/{activationItems.length} completed
            </p>
          </div>
          <div className="h-2 rounded-full bg-slate-200">
            <div className="h-2 rounded-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <ul className="mt-4 space-y-2">
            {activationItems.map((item) => (
              <li key={item.label} className="flex items-start gap-2 text-sm">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 rounded-full ${item.done ? "bg-emerald-500" : "bg-slate-300"}`}
                  aria-hidden
                />
                <span className={item.done ? "text-slate-900" : "text-slate-600"}>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <Card className="shadow-md">
        <h3 className="text-lg font-semibold text-slate-900">Recommended next step</h3>
        <p className="mt-2 text-sm text-slate-600">
          If this is your first time, start with your profile so match suggestions are more accurate.
        </p>
        <Link
          href="/profile"
          className="mt-4 inline-flex items-center justify-center rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-500"
        >
          Open profile setup
        </Link>

        <div className="mt-6 border-t border-slate-200 pt-4">
          <h4 className="text-sm font-semibold text-slate-800">Why this works</h4>
          <ul className="mt-2 space-y-2 text-sm text-slate-600">
            <li>Profile details improve trust and acceptance rates.</li>
            <li>Location allows realistic nearby pairing in seconds.</li>
            <li>Telegram helps you react faster when a match appears.</li>
          </ul>
        </div>
      </Card>
    </section>
  );
}
