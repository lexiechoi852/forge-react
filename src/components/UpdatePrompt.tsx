import { useRegisterSW } from "virtual:pwa-register/react";

// An installed app can stay open for days without a reload, so look for a new version hourly.
const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

/** Offers a new version of Forge once it has downloaded; it is used only when the user chooses. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      setInterval(() => {
        // Skip while offline; the next check will catch up.
        if (navigator.onLine) void registration.update();
      }, UPDATE_CHECK_INTERVAL_MS);
    },
  });

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex items-center gap-3 rounded-2xl bg-background-secondary p-3 pl-4 text-sm text-white shadow-lg md:inset-x-auto md:right-6 md:bottom-6 md:max-w-sm"
    >
      <p className="flex-1">A new version of Forge is available.</p>
      <button
        type="button"
        onClick={() => setNeedRefresh(false)}
        className="cursor-pointer rounded-xl px-3 py-2 font-semibold text-stone-300 hover:text-white"
      >
        Later
      </button>
      <button
        type="button"
        onClick={() => void updateServiceWorker(true)}
        className="cursor-pointer rounded-xl bg-lime-400 px-3 py-2 font-semibold text-black hover:bg-lime-300"
      >
        Reload
      </button>
    </div>
  );
}
