/**
 * Thin adapter over the Telegram WebApp bridge. Everything degrades to a no-op
 * in a plain browser so the mockup runs standalone.
 */

type HapticStyle = "light" | "medium" | "rigid" | "soft";
type NotificationStyle = "error" | "success" | "warning";

type TelegramWebApp = {
  colorScheme?: "light" | "dark";
  ready?: () => void;
  expand?: () => void;
  openTelegramLink?: (url: string) => void;
  HapticFeedback?: {
    impactOccurred?: (style: HapticStyle) => void;
    notificationOccurred?: (style: NotificationStyle) => void;
    selectionChanged?: () => void;
  };
};

function bridge(): TelegramWebApp | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { Telegram?: { WebApp?: TelegramWebApp } }).Telegram?.WebApp;
}

export function telegramReady(): void {
  const app = bridge();
  app?.ready?.();
  app?.expand?.();
}

export function telegramScheme(): "light" | "dark" | null {
  return bridge()?.colorScheme ?? null;
}

export const haptic = {
  tap(style: HapticStyle = "light") {
    bridge()?.HapticFeedback?.impactOccurred?.(style);
  },
  select() {
    bridge()?.HapticFeedback?.selectionChanged?.();
  },
  notify(style: NotificationStyle) {
    bridge()?.HapticFeedback?.notificationOccurred?.(style);
  },
};

export function openChat(url: string): void {
  const app = bridge();
  if (app?.openTelegramLink) {
    app.openTelegramLink(url);
    return;
  }
  if (typeof window !== "undefined") window.open(url, "_blank", "noopener");
}
