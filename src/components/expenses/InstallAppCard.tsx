import { CheckCircle2, Download, MoreVertical, Share2, WifiOff } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionTitle } from "@/components/expenses/PageHeader";
import {
  getInstallPrompt,
  getServerInstallPrompt,
  promptAppInstall,
  subscribeToInstallPrompt,
} from "@/lib/install-prompt";

export function InstallAppCard() {
  const installPrompt = useSyncExternalStore(subscribeToInstallPrompt, getInstallPrompt, getServerInstallPrompt);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    const updateInstalled = () => {
      const iosNavigator = navigator as Navigator & { standalone?: boolean };
      setIsInstalled(standaloneQuery.matches || iosNavigator.standalone === true);
    };
    const onInstalled = () => setIsInstalled(true);

    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    updateInstalled();
    standaloneQuery.addEventListener("change", updateInstalled);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      standaloneQuery.removeEventListener("change", updateInstalled);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    const outcome = await promptAppInstall();
    if (outcome === "accepted") toast.success("RupeeFlow installation accepted");
    if (outcome === "dismissed") toast.message("Install anytime from your browser menu");
  }

  return (
    <Card className="p-5 sm:p-6">
      <SectionTitle title="Install RupeeFlow" description="Open it from your home screen like a regular app" />
      {isInstalled ? (
        <div className="flex items-center gap-3 rounded-xl bg-primary-soft p-3.5 text-sm font-semibold text-primary">
          <CheckCircle2 className="size-5 shrink-0" />
          RupeeFlow is installed on this device
        </div>
      ) : (
        <div className="space-y-3">
          {installPrompt && (
            <Button className="w-full sm:w-auto" onClick={() => void install()}>
              <Download /> Install RupeeFlow
            </Button>
          )}
          <div className="rounded-xl bg-muted p-4 text-sm">
            {isIos ? (
              <div className="flex gap-3">
                <Share2 className="mt-0.5 size-5 shrink-0 text-primary" />
                <p><strong>iPhone:</strong> In Safari, tap <strong>Share</strong>, then <strong>Add to Home Screen</strong> and <strong>Add</strong>.</p>
              </div>
            ) : (
              <div className="flex gap-3">
                <MoreVertical className="mt-0.5 size-5 shrink-0 text-primary" />
                <p><strong>Android or desktop:</strong> In Chrome, open the browser menu and tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
              </div>
            )}
          </div>
        </div>
      )}
      <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
        <WifiOff className="mt-0.5 size-4 shrink-0" />
        Your expenses stay on this device. Offline use works in the published app after it has opened online once.
      </p>
    </Card>
  );
}
