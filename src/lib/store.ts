import { useSyncExternalStore } from "react";
import type {
  Appointment,
  AssessmentResult,
  ConsentRecord,
  DemoSession,
  MedicalItem,
  Measurement,
  NotificationItem,
  Profile,
} from "@/data/types";
import {
  DEMO_APPOINTMENTS,
  DEMO_ASSESSMENT,
  DEMO_CONSENTS,
  DEMO_MEDICAL_PROFILE,
  DEMO_MEASUREMENTS,
  DEMO_NOTIFICATIONS,
  DEMO_PROFILE,
} from "@/data/mockData";

/**
 * TakeHealth demo store.
 *
 * All data lives in localStorage under "takehealth:*". This is a clearly
 * labelled demonstration layer: when a real backend is connected, every action
 * here maps 1:1 to an authenticated API call and the persistence moves to the
 * server. Nothing here pretends to be durable server storage.
 */

const KEYS = {
  onboarding: "takehealth:onboarded",
  session: "takehealth:session",
  profile: "takehealth:profile",
  medical: "takehealth:medical",
  measurements: "takehealth:measurements",
  appointments: "takehealth:appointments",
  saved: "takehealth:saved-facilities",
  assessment: "takehealth:assessment",
  consents: "takehealth:consents",
  notifications: "takehealth:notifications",
  sync: "takehealth:sync",
} as const;

export interface SyncState {
  lastSyncedAt: string | null;
  pendingSync: boolean;
}

export interface MedicalProfile {
  allergies: MedicalItem[];
  medications: MedicalItem[];
  conditions: MedicalItem[];
  history: MedicalItem[];
  procedures: MedicalItem[];
  familyHistory: MedicalItem[];
}

interface Persisted {
  session: DemoSession | null;
  profile: Profile;
  medical: MedicalProfile;
  measurements: Measurement[];
  appointments: Appointment[];
  savedFacilities: string[];
  assessment: AssessmentResult | null;
  consents: ConsentRecord;
  notifications: NotificationItem[];
  sync: SyncState;
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked — demo mode continues in memory.
  }
}

let state: Persisted = {
  session: null,
  profile: DEMO_PROFILE,
  medical: DEMO_MEDICAL_PROFILE,
  measurements: DEMO_MEASUREMENTS,
  appointments: DEMO_APPOINTMENTS,
  savedFacilities: ["fac-002", "fac-006"],
  assessment: DEMO_ASSESSMENT,
  consents: DEMO_CONSENTS,
  notifications: DEMO_NOTIFICATIONS,
  sync: { lastSyncedAt: null, pendingSync: false },
};

let hydrated = false;
const listeners = new Set<() => void>();

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  state = {
    session: readJSON<DemoSession | null>(KEYS.session, null),
    profile: readJSON<Profile>(KEYS.profile, DEMO_PROFILE),
    medical: readJSON<MedicalProfile>(KEYS.medical, DEMO_MEDICAL_PROFILE),
    measurements: readJSON<Measurement[]>(KEYS.measurements, DEMO_MEASUREMENTS),
    appointments: readJSON<Appointment[]>(KEYS.appointments, DEMO_APPOINTMENTS),
    savedFacilities: readJSON<string[]>(KEYS.saved, ["fac-002", "fac-006"]),
    assessment: readJSON<AssessmentResult | null>(KEYS.assessment, DEMO_ASSESSMENT),
    consents: readJSON<ConsentRecord>(KEYS.consents, DEMO_CONSENTS),
    notifications: readJSON<NotificationItem[]>(KEYS.notifications, DEMO_NOTIFICATIONS),
    sync: readJSON<SyncState>(KEYS.sync, { lastSyncedAt: null, pendingSync: false }),
  };
}

function persist(changed: boolean = false) {
  if (typeof window === "undefined") return;
  writeJSON(KEYS.session, state.session);
  writeJSON(KEYS.profile, state.profile);
  writeJSON(KEYS.medical, state.medical);
  writeJSON(KEYS.measurements, state.measurements);
  writeJSON(KEYS.appointments, state.appointments);
  writeJSON(KEYS.saved, state.savedFacilities);
  writeJSON(KEYS.assessment, state.assessment);
  writeJSON(KEYS.consents, state.consents);
  writeJSON(KEYS.notifications, state.notifications);
  writeJSON(KEYS.sync, state.sync);
  if (changed) markPending();
  listeners.forEach((l) => l());
}

/**
 * Simulated synchronisation: local changes are flagged "pending" and the
 * pending flag clears when the browser is online after a short delay. When a
 * real backend is connected, this is where the sync queue flushes.
 */
function markPending() {
  state.sync = { ...state.sync, pendingSync: true };
  writeJSON(KEYS.sync, state.sync);
  if (typeof window !== "undefined" && navigator.onLine) {
    window.setTimeout(() => {
      state.sync = { lastSyncedAt: new Date().toISOString(), pendingSync: false };
      writeJSON(KEYS.sync, state.sync);
      listeners.forEach((l) => l());
    }, 2500);
  }
}

function set(updates: Partial<Persisted>, changed = true) {
  hydrate();
  state = { ...state, ...updates };
  persist(changed);
}

/* ------------------------------------------------------------------ */
/* React binding                                                       */
/* ------------------------------------------------------------------ */

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  hydrate();
  return state;
}

export function useStore(): Persisted {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export const store = {
  isOnboarded(): boolean {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(KEYS.onboarding) === "1";
  },
  completeOnboarding() {
    if (typeof window !== "undefined") localStorage.setItem(KEYS.onboarding, "1");
  },
  resetOnboarding() {
    if (typeof window !== "undefined") localStorage.removeItem(KEYS.onboarding);
  },

  signInDemo(session: DemoSession) {
    set({ session }, false);
  },
  signOut() {
    set({ session: null }, false);
  },

  updateProfile(profile: Partial<Profile>) {
    set({ profile: { ...state.profile, ...profile } });
  },
  updateMedical(medical: Partial<MedicalProfile>) {
    set({ medical: { ...state.medical, ...medical } });
  },

  addMeasurement(m: Omit<Measurement, "id" | "recordedAt">) {
    const item: Measurement = {
      ...m,
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      recordedAt: new Date().toISOString(),
    };
    set({ measurements: [item, ...state.measurements] });
  },

  /** Duplicate-submission protection: the same idempotency key is a no-op. */
  requestAppointment(a: Omit<Appointment, "id" | "status" | "createdAt" | "idempotencyKey">): Appointment | null {
    hydrate();
    const key = `${a.facilityId}|${a.reason}|${a.preferredDate}`;
    if (state.appointments.some((apt) => apt.idempotencyKey === key)) return null;
    const appointment: Appointment = {
      ...a,
      id: `apt-${Date.now()}`,
      status: "requested",
      createdAt: new Date().toISOString(),
      idempotencyKey: key,
    };
    set({ appointments: [appointment, ...state.appointments] });
    return appointment;
  },
  updateAppointmentStatus(id: string, status: Appointment["status"]) {
    set({ appointments: state.appointments.map((a) => (a.id === id ? { ...a, status } : a)) });
  },
  rescheduleAppointment(id: string, date: string, time: string) {
    set({
      appointments: state.appointments.map((a) =>
        a.id === id ? { ...a, preferredDate: date, preferredTime: time, status: "rescheduled" } : a,
      ),
    });
  },

  toggleSavedFacility(id: string) {
    const has = state.savedFacilities.includes(id);
    set({ savedFacilities: has ? state.savedFacilities.filter((f) => f !== id) : [...state.savedFacilities, id] });
  },

  saveAssessment(result: AssessmentResult) {
    set({ assessment: result });
  },

  updateConsents(consents: Partial<ConsentRecord>) {
    set({
      consents: {
        ...state.consents,
        ...consents,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  markNotificationsRead() {
    set({ notifications: state.notifications.map((n) => ({ ...n, read: true })) });
  },

  /** Clears the demo layer completely (used by the account-deletion request). */
  clearAllDemoData() {
    if (typeof window !== "undefined") {
      Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    }
    hydrated = false;
    hydrate();
    listeners.forEach((l) => l());
  },
};

/** BMI computed from the latest valid height + weight Observations. */
export function computeBmi(measurements: Measurement[]): { value: number; heightCm: number; weightKg: number } | null {
  const weight = measurements.find((m) => m.type === "weight");
  const height = measurements.find((m) => m.type === "height");
  if (!weight || !height || weight.value <= 0 || height.value <= 0) return null;
  const heightM = height.value / 100;
  return {
    value: Math.round((weight.value / (heightM * heightM)) * 10) / 10,
    heightCm: height.value,
    weightKg: weight.value,
  };
}

export function latestMeasurements(measurements: Measurement[]): Partial<Record<Measurement["type"], Measurement>> {
  const latest: Partial<Record<Measurement["type"], Measurement>> = {};
  for (const m of measurements) {
    if (!latest[m.type]) latest[m.type] = m;
  }
  return latest;
}
