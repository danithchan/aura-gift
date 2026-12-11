import { useEffect } from "react";

type PollRequest = (signal: AbortSignal) => Promise<void>;

export function useVisibilityPolling(
  request: PollRequest,
  intervalMs: number
) {
  useEffect(() => {
    let disposed = false;
    let timer: number | null = null;
    let activeController: AbortController | null = null;
    let requestPending = false;
    let refreshWhenIdle = false;

    const clearTimer = () => {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    };

    const schedule = (delay: number) => {
      if (
        disposed ||
        document.visibilityState !== "visible"
      ) {
        return;
      }

      clearTimer();
      timer = window.setTimeout(() => {
        timer = null;
        void run();
      }, delay);
    };

    const run = async () => {
      if (
        disposed ||
        document.visibilityState !== "visible"
      ) {
        return;
      }

      if (requestPending) {
        refreshWhenIdle = true;
        return;
      }

      requestPending = true;
      const controller = new AbortController();
      activeController = controller;

      try {
        await request(controller.signal);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Automatic refresh failed:", error);
        }
      } finally {
        requestPending = false;

        if (activeController === controller) {
          activeController = null;
        }

        if (
          !disposed &&
          document.visibilityState === "visible"
        ) {
          const delay = refreshWhenIdle ? 0 : intervalMs;
          refreshWhenIdle = false;
          schedule(delay);
        }
      }
    };

    const handleVisibilityChange = () => {
      clearTimer();

      if (document.visibilityState === "hidden") {
        activeController?.abort();
        return;
      }

      if (requestPending) {
        refreshWhenIdle = true;
        return;
      }

      refreshWhenIdle = false;
      schedule(0);
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    // Deferring lets StrictMode's setup/cleanup replay cancel the discarded run.
    if (document.visibilityState === "visible") {
      schedule(0);
    }

    return () => {
      disposed = true;
      clearTimer();
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
      activeController?.abort();
    };
  }, [intervalMs, request]);
}
