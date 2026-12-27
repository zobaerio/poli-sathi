"use client";
/** Registers the service worker. Coordinator: mount <PwaRegister /> in layout.
 *  Does NOT ask for notification permission — that happens only on an
 *  explicit tap in /notifications (see src/lib/push.ts). */
import { useEffect } from "react";
import { registerServiceWorker } from "@/lib/push";

export function PwaRegister() {
  useEffect(() => {
    void registerServiceWorker();
  }, []);
  return null;
}
