/**
 * Client-side Web Push Notification Manager.
 * Interfaces with Service Worker PushManager to register and manage browser push alerts.
 */

export function isPushSupported(): boolean {
  if (typeof window === "undefined") return false;
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function getPushPermission(): NotificationPermission {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "default";
  }
  return Notification.permission;
}

export async function getActiveSubscription(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;

  try {
    const registration = await navigator.serviceWorker.ready;
    return await registration.pushManager.getSubscription();
  } catch (err) {
    console.warn("[push] failed to retrieve active subscription:", err);
    return null;
  }
}

/**
 * Requests permission and subscribes to push notifications via the active Service Worker.
 */
export async function subscribeToPushNotifications(): Promise<{
  success: boolean;
  subscription?: PushSubscription | null;
  error?: string;
}> {
  if (!isPushSupported()) {
    return { success: false, error: "Push notifications are not supported by this browser." };
  }

  try {
    // 1. Request notification permission
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      return { success: false, error: "Notification permission was denied or dismissed." };
    }

    // 2. Ensure service worker is registered and ready
    const registration = await navigator.serviceWorker.ready;

    // Check existing subscription
    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      // Create new subscription
      // Note: If no VAPID applicationServerKey is provided, browser generates standard push endpoint
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
      });
    }

    // 3. Register subscription with AniVerse backend
    if (subscription) {
      await fetch("/api/notifications/push-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      }).catch((err) => {
        console.warn("[push] failed to sync subscription to backend:", err);
      });
    }

    return { success: true, subscription };
  } catch (err: any) {
    console.error("[push] subscription error:", err);
    return { success: false, error: err.message || "Failed to register push subscription." };
  }
}

/**
 * Unsubscribes from browser push notifications.
 */
export async function unsubscribeFromPushNotifications(): Promise<{ success: boolean }> {
  if (!isPushSupported()) return { success: true };

  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();

    if (subscription) {
      await subscription.unsubscribe();

      // Notify backend
      await fetch("/api/notifications/push-subscription", {
        method: "DELETE",
      }).catch(() => {});
    }

    return { success: true };
  } catch (err) {
    console.warn("[push] unsubscribe error:", err);
    return { success: false };
  }
}
