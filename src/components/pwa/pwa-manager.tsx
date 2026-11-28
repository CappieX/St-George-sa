"use client";

import { Download, RefreshCw, Share2, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getDictionary } from "@/i18n/messages";
import type { Locale } from "@/types/content";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: InstallPromptEvent;
  }
}

type PwaManagerProps = {
  locale: Locale;
};

function isIOSDevice(): boolean {
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator &&
      (navigator as Navigator & { standalone?: boolean }).standalone === true)
  );
}

function subscribeToStandalone(onChange: () => void): () => void {
  const displayMode = window.matchMedia("(display-mode: standalone)");
  displayMode.addEventListener("change", onChange);
  window.addEventListener("appinstalled", onChange);
  return () => {
    displayMode.removeEventListener("change", onChange);
    window.removeEventListener("appinstalled", onChange);
  };
}

function subscribeToDevice(): () => void {
  return () => undefined;
}

export function PwaManager({ locale }: PwaManagerProps) {
  const dict = getDictionary(locale);
  const [installPrompt, setInstallPrompt] =
    useState<InstallPromptEvent | null>(null);
  const iosDevice = useSyncExternalStore(
    subscribeToDevice,
    isIOSDevice,
    () => false,
  );
  const standalone = useSyncExternalStore(
    subscribeToStandalone,
    isStandalone,
    () => false,
  );
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [waitingWorker, setWaitingWorker] =
    useState<ServiceWorker | null>(null);
  const [registrationFailed, setRegistrationFailed] = useState(false);
  const activateUpdate = useRef(false);

  useEffect(() => {
    const handleInstallPrompt = (event: InstallPromptEvent) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setInstallPrompt(null);
      setShowIosHelp(false);
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    if (
      process.env.NODE_ENV === "production" &&
      "serviceWorker" in navigator &&
      window.isSecureContext
    ) {
      void navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((registration) => {
          const checkWaitingWorker = () => {
            if (registration.waiting && navigator.serviceWorker.controller) {
              setWaitingWorker(registration.waiting);
            }
          };

          checkWaitingWorker();
          registration.addEventListener("updatefound", () => {
            const installingWorker = registration.installing;
            if (!installingWorker) return;

            installingWorker.addEventListener("statechange", () => {
              if (
                installingWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setWaitingWorker(registration.waiting ?? installingWorker);
              }
            });
          });
          void registration.update().catch((error: unknown) => {
            console.error("Service worker update check failed.", error);
          });
        })
        .catch((error: unknown) => {
          console.error("Service worker registration failed.", error);
          setRegistrationFailed(true);
        });

      const handleControllerChange = () => {
        if (activateUpdate.current) window.location.reload();
      };
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        handleControllerChange,
      );

      return () => {
        window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
        window.removeEventListener("appinstalled", handleInstalled);
        navigator.serviceWorker.removeEventListener(
          "controllerchange",
          handleControllerChange,
        );
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) {
      setShowIosHelp(true);
      return;
    }

    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setInstallPrompt(null);
  }

  function applyUpdate() {
    if (!waitingWorker) return;
    activateUpdate.current = true;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
  }

  const canInstall = !standalone && (Boolean(installPrompt) || iosDevice);
  const showControls =
    canInstall || waitingWorker !== null || registrationFailed;

  if (!showControls) return null;

  return (
    <aside
      aria-live="polite"
      className="sg-pwa-manager fixed right-4 bottom-[var(--bottom-chrome-prompt)] z-40 flex max-w-[min(22rem,calc(100vw-2rem))] flex-col gap-2 lg:right-6 lg:bottom-[6.75rem]"
    >
      {waitingWorker && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 text-foreground shadow-raised">
          <p className="flex-1 text-body-sm">{dict.pwa.updateAvailable}</p>
          <button
            type="button"
            onClick={applyUpdate}
            className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-heritage-500 px-4 text-caption font-bold text-white focus-visible:outline-offset-4"
          >
            <RefreshCw aria-hidden className="h-4 w-4" />
            {dict.pwa.update}
          </button>
        </div>
      )}

      {canInstall && !waitingWorker && (
        <button
          type="button"
          onClick={() =>
            void installApp().catch((error: unknown) => {
              console.error("PWA installation prompt failed.", error);
            })
          }
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-pill bg-heritage-500 px-5 text-body-sm font-bold text-white shadow-raised focus-visible:outline-offset-4"
        >
          {iosDevice ? (
            <Share2 aria-hidden className="h-4 w-4" />
          ) : (
            <Download aria-hidden className="h-4 w-4" />
          )}
          {dict.pwa.install}
        </button>
      )}

      {registrationFailed && (
        <p
          role="status"
          className="rounded-lg bg-surface px-3 py-2 text-caption text-foreground shadow-card"
        >
          {dict.pwa.registrationFailed}
        </p>
      )}

      {showIosHelp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-ios-title"
          className="rounded-xl border border-border bg-surface p-4 text-foreground shadow-raised"
        >
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <h2 id="pwa-ios-title" className="font-display font-bold">
                {dict.pwa.iosTitle}
              </h2>
              <p className="mt-2 text-body-sm">{dict.pwa.iosSteps}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowIosHelp(false)}
              aria-label={dict.pwa.dismiss}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-surface-muted"
            >
              <X aria-hidden className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
