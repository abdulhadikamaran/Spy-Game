import { create } from "zustand";

export interface UpdateWorker {
  state: string;
  postMessage: (message: unknown) => void;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

export interface UpdateRegistration {
  waiting: UpdateWorker | null;
  installing: UpdateWorker | null;
  update: () => Promise<void>;
}

function waitForInstalled(worker: UpdateWorker): Promise<"installed" | "redundant"> {
  if (worker.state === "installed") return Promise.resolve("installed");
  if (worker.state === "redundant") return Promise.resolve("redundant");
  if (!worker.addEventListener) return Promise.resolve("redundant");
  return new Promise((resolve) => {
    const onStateChange = () => {
      if (worker.state === "installed" || worker.state === "redundant") {
        worker.removeEventListener?.("statechange", onStateChange);
        resolve(worker.state);
      }
    };
    worker.addEventListener!("statechange", onStateChange);
  });
}

interface UpdateState {
  supported: boolean;
  registration: UpdateRegistration | null;
  updateAvailable: boolean;
  checking: boolean;
  applying: boolean;
  status: string;
  setSupported: (supported: boolean) => void;
  setRegistration: (
    registration: UpdateRegistration | null,
    hasController?: boolean,
  ) => void;
  markUpdateReady: () => void;
  clearStatus: () => void;
  applyUpdate: () => Promise<boolean>;
  checkForUpdate: (options?: { applyWhenReady?: boolean }) => Promise<boolean>;
}

export const useUpdateStore = create<UpdateState>((set, get) => ({
  supported: false,
  registration: null,
  updateAvailable: false,
  checking: false,
  applying: false,
  status: "",

  setSupported: (supported) => set({ supported }),

  setRegistration: (registration, hasController = true) =>
    set({
      registration,
      updateAvailable: Boolean(hasController && registration?.waiting),
    }),

  markUpdateReady: () =>
    set({
      updateAvailable: true,
      checking: false,
      status: "",
    }),

  clearStatus: () => set({ status: "" }),

  applyUpdate: async () => {
    const waiting = get().registration?.waiting;
    if (!waiting) {
      return get().checkForUpdate({ applyWhenReady: true });
    }
    if (get().applying) return false;
    set({ applying: true, checking: false, status: "" });
    waiting.postMessage({ type: "SKIP_WAITING" });
    return true;
  },

  checkForUpdate: async (options) => {
    const { supported, registration, checking, applying } = get();
    if (checking || applying) return false;
    if (!supported || !registration) {
      set({ status: "نوێکردنەوە تەنها لە وەشانی دامەزراو یان وێبسایتدا بەردەستە." });
      return false;
    }

    set({ checking: true, status: "" });
    try {
      await registration.update();

      if (registration.waiting) {
        set({ updateAvailable: true, checking: false });
        if (options?.applyWhenReady) {
          await get().applyUpdate();
        }
        return true;
      }

      if (registration.installing) {
        const result = await waitForInstalled(registration.installing);
        if (result === "installed" && registration.waiting) {
          set({ updateAvailable: true, checking: false });
          if (options?.applyWhenReady) {
            await get().applyUpdate();
          }
          return true;
        }
      }

      set({
        checking: false,
        status: "ئەپەکە لەسەر کۆتا وەشانە.",
      });
      return false;
    } catch {
      set({
        checking: false,
        status: "نەتوانرا پشکنین بکرێت. دڵنیابە لە ئینتەرنێت.",
      });
      return false;
    }
  },
}));
