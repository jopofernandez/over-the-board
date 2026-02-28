export type ActivationFlag = "profileComplete" | "locationEnabled" | "telegramLinked";

type ActivationState = Record<ActivationFlag, boolean>;
type ProductEventName =
  | "profile_saved"
  | "location_permission_granted"
  | "location_permission_denied"
  | "match_search_started"
  | "match_search_succeeded"
  | "match_search_empty"
  | "match_search_failed"
  | "invite_clicked";

const ACTIVATION_STORAGE_KEY = "otb.activation.v1";
const EVENTS_STORAGE_KEY = "otb.events.v1";
const MAX_STORED_EVENTS = 100;

const defaultActivationState: ActivationState = {
  profileComplete: false,
  locationEnabled: false,
  telegramLinked: false
};

export function readActivationState(): ActivationState {
  if (typeof window === "undefined") {
    return defaultActivationState;
  }

  try {
    const raw = window.localStorage.getItem(ACTIVATION_STORAGE_KEY);
    if (!raw) {
      return defaultActivationState;
    }

    const parsed = JSON.parse(raw) as Partial<ActivationState>;
    return {
      profileComplete: Boolean(parsed.profileComplete),
      locationEnabled: Boolean(parsed.locationEnabled),
      telegramLinked: Boolean(parsed.telegramLinked)
    };
  } catch {
    return defaultActivationState;
  }
}

export function setActivationFlag(flag: ActivationFlag, value: boolean): void {
  if (typeof window === "undefined") {
    return;
  }

  const nextState = {
    ...readActivationState(),
    [flag]: value
  };

  window.localStorage.setItem(ACTIVATION_STORAGE_KEY, JSON.stringify(nextState));
}

export function trackProductEvent(name: ProductEventName, payload?: Record<string, unknown>): void {
  const event = {
    name,
    payload: payload ?? {},
    at: new Date().toISOString()
  };

  console.info("[product-event]", event);

  if (typeof window === "undefined") {
    return;
  }

  try {
    const raw = window.localStorage.getItem(EVENTS_STORAGE_KEY);
    const current = raw ? (JSON.parse(raw) as Array<Record<string, unknown>>) : [];
    const next = [...current, event].slice(-MAX_STORED_EVENTS);
    window.localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Intentionally ignore storage failures in lightweight analytics.
  }
}
