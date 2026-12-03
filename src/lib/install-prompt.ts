export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let capturing = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function captureInstallPrompt() {
  if (typeof window === "undefined" || capturing) return () => undefined;
  capturing = true;

  const onBeforeInstallPrompt = (event: Event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notifyListeners();
  };
  const onAppInstalled = () => {
    deferredPrompt = null;
    notifyListeners();
  };

  window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
  window.addEventListener("appinstalled", onAppInstalled);

  return () => {
    window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.removeEventListener("appinstalled", onAppInstalled);
    capturing = false;
  };
}

export function subscribeToInstallPrompt(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getInstallPrompt() {
  return deferredPrompt;
}

export function getServerInstallPrompt(): BeforeInstallPromptEvent | null {
  return null;
}

export async function promptAppInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  const installPrompt = deferredPrompt;
  if (!installPrompt) return "unavailable";

  deferredPrompt = null;
  notifyListeners();
  await installPrompt.prompt();
  return (await installPrompt.userChoice).outcome;
}
