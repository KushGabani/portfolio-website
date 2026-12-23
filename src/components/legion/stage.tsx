"use client";

import { useEffect } from "react";

/* Starts the canvas scenes once the page is up. The sections stay server-rendered. */
export default function Stage() {
  useEffect(() => {
    let gone = false;
    let stop: (() => void) | undefined;
    import("@/legion/start").then(({ start }) => {
      if (!gone) stop = start();
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  return null;
}
