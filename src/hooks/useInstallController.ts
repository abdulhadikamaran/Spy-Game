import { useEffect } from "react";
import {
  detectInstallPlatform,
  InstallEvent,
  useInstallStore,
} from "../store/installStore";

export function useInstallController() {
  useEffect(() => {
    const display = matchMedia("(display-mode: standalone)");
    const standalone = () =>
      display.matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    useInstallStore.setState({
      platform: detectInstallPlatform(
        navigator.userAgent,
        navigator.platform,
        navigator.maxTouchPoints || 0,
      ),
      installed: standalone(),
    });
    const beforeInstall = (event: Event) => {
      event.preventDefault();
      if (!standalone())
        useInstallStore.setState({ deferred: event as InstallEvent });
    };
    const installed = () => useInstallStore.getState().markInstalled();
    const changed = () => {
      if (standalone()) installed();
    };
    window.addEventListener("beforeinstallprompt", beforeInstall);
    window.addEventListener("appinstalled", installed);
    display.addEventListener("change", changed);
    return () => {
      window.removeEventListener("beforeinstallprompt", beforeInstall);
      window.removeEventListener("appinstalled", installed);
      display.removeEventListener("change", changed);
    };
  }, []);
}
