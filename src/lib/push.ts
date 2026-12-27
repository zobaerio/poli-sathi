"use client";
/**
 * Web Push + PWA helpers (client only).
 * Permission is requested ONLY from subscribePush(), which must be called
 * from an explicit user tap — never on page load.
 */
import { supabaseBrowser } from "./supabase/client";

export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

export function pushSupported(): boolean {
  return typeof window !== "undefined"
    && "serviceWorker" in navigator
    && "PushManager" in window
    && "Notification" in window;
}

export function pushPermission(): NotificationPermission | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  } catch {
    return null;
  }
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const output = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
}

export type SubscribeResult =
  | { ok: true }
  | { ok: false; reason: "unsupported" | "no-vapid" | "denied" | "not-logged-in" | "save-failed" | "error" };

/** Ask permission (explicit tap only), subscribe, and save to push_subscriptions. */
export async function subscribePush(userId: string | null): Promise<SubscribeResult> {
  if (!pushSupported()) return { ok: false, reason: "unsupported" };
  if (!VAPID_PUBLIC_KEY) return { ok: false, reason: "no-vapid" };
  if (!userId) return { ok: false, reason: "not-logged-in" };
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return { ok: false, reason: "denied" };
    const reg = (await registerServiceWorker()) ?? (await navigator.serviceWorker.ready);
    const existing = await reg.pushManager.getSubscription();
    const sub = existing ?? await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
    const json = sub.toJSON();
    const sb = supabaseBrowser();
    if (!sb || !json.endpoint || !json.keys) return { ok: false, reason: "save-failed" };
    const row = { user_id: userId, endpoint: json.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth };
    const { error } = await sb.from("push_subscriptions").upsert(row, { onConflict: "endpoint" });
    if (error) {
      // Fallback if the unique constraint is on (user_id, endpoint) instead.
      const retry = await sb.from("push_subscriptions")
        .upsert(row, { onConflict: "user_id,endpoint" });
      if (retry.error) return { ok: false, reason: "save-failed" };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: "error" };
  }
}

export async function unsubscribePush(): Promise<boolean> {
  if (!pushSupported()) return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return true;
    const endpoint = sub.endpoint;
    await sub.unsubscribe();
    const sb = supabaseBrowser();
    if (sb) await sb.from("push_subscriptions").delete().eq("endpoint", endpoint);
    return true;
  } catch {
    return false;
  }
}

export async function isPushSubscribed(): Promise<boolean> {
  if (!pushSupported() || Notification.permission !== "granted") return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    return Boolean(await reg.pushManager.getSubscription());
  } catch {
    return false;
  }
}

/* ---- bell badge helper (cached unread count + installed-app badge) ---- */
const BADGE_KEY = "ps-unread-count";

export function setUnreadBadge(count: number) {
  try { localStorage.setItem(BADGE_KEY, String(Math.max(0, count))); } catch { /* ignore */ }
  try {
    const nav = navigator as Navigator & {
      setAppBadge?: (n?: number) => Promise<void>;
      clearAppBadge?: () => Promise<void>;
    };
    if (count > 0) void nav.setAppBadge?.(count);
    else void nav.clearAppBadge?.();
  } catch { /* ignore */ }
}

export function cachedUnreadBadge(): number {
  try { return Number(localStorage.getItem(BADGE_KEY) ?? 0) || 0; } catch { return 0; }
}
