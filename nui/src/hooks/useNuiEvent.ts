import { useEffect, useRef } from "react";

/**
 * A hook that listens for NUI messages from the client.
 * @param action - The action string to listen for
 * @param handler - The callback function to run when the action is received
 */
export const useNuiEvent = <T = any>(action: string, handler: (data: T) => void) => {
  const savedHandler = useRef<((data: T) => void) | undefined>(undefined);

  // Update handler
  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const eventListener = (event: MessageEvent) => {
      const { action: eventAction, data } = event.data;

      if (savedHandler.current) {
        if (eventAction === action) {
          savedHandler.current(data);
        }
      }
    };

    window.addEventListener("message", eventListener);
    return () => window.removeEventListener("message", eventListener);
  }, [action]);
};
