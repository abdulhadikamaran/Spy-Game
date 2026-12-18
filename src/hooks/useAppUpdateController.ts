import { useEffect } from "react";
import { UpdateRegistration, useUpdateStore } from "../store/updateStore";

export function useAppUpdateController() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      useUpdateStore.getState().setSupported(false);
      return;
    }
    useUpdateStore.getState().setSupported(true);

    let disposed = false;
    let reloaded = false;
    const hadController = Boolean(navigator.serviceWorker.controller);
    let registration: ServiceWorkerRegistration | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const triggerReload = () => {
      if (reloaded) return;
      reloaded = true;
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      window.location.reload();
    };

    const watchInstalling = (worker: ServiceWorker | null) => {
      if (!worker) return;
      const onStateChange = () => {
        if (
          worker.state === "installed" &&
          navigator.serviceWorker.controller &&
          !disposed
        ) {
          useUpdateStore.getState().markUpdateReady();
        }
      };
      worker.addEventListener("statechange", onStateChange);
    };

    const onUpdateFound = () => {
      if (registration) watchInstalling(registration.installing);
    };

    const onControllerChange = () => {
      if (hadController || useUpdateStore.getState().applying) {
        triggerReload();
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && registration) {
        void registration.update().catch(() => {});
      }
    };

    const unsubscribe = useUpdateStore.subscribe((state, prev) => {
      if (state.applying && !prev.applying) {
        // Guard against browsers where controllerchange is delayed after skipWaiting.
        fallbackTimer = setTimeout(triggerReload, 1500);
      }
    });

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange,
    );
    document.addEventListener("visibilitychange", onVisibilityChange);

    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => {
        if (disposed) return;
        registration = reg;
        useUpdateStore
          .getState()
          .setRegistration(reg as unknown as UpdateRegistration);
        if (reg.waiting && navigator.serviceWorker.controller) {
          useUpdateStore.getState().markUpdateReady();
        }
        if (reg.installing) {
          watchInstalling(reg.installing);
        }
        reg.addEventListener("updatefound", onUpdateFound);
        void reg.update().catch(() => {});
      })
      .catch(() => {
        if (!disposed) {
          useUpdateStore.getState().setRegistration(null);
        }
      });

    return () => {
      disposed = true;
      if (fallbackTimer !== null) clearTimeout(fallbackTimer);
      unsubscribe();
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
      document.removeEventListener("visibilitychange", onVisibilityChange);
      registration?.removeEventListener("updatefound", onUpdateFound);
    };
  }, []);
}
