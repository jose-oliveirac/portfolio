"use client";

import { useEffect, useRef, useState } from "react";
import { KeyButton } from "@/components/instrument/Key";

type CopyEmailButtonProps = {
  email: string;
  label: string;
  copiedLabel: string;
  failedLabel: string;
  className?: string;
};

type Status = "idle" | "copied" | "failed";

/**
 * A key that copies the email. It latches down while "copied" shows, and says so out loud
 * (live region). If the clipboard is blocked, it tells the visitor to select the address instead.
 */
export function CopyEmailButton({ email, label, copiedLabel, failedLabel, className }: CopyEmailButtonProps) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyEmail = async () => {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
      timer.current = window.setTimeout(() => setStatus("idle"), 2400);
    } catch {
      setStatus("failed");
    }
  };

  return (
    <div className={className}>
      <KeyButton
        legend={status === "copied" ? copiedLabel : label}
        glyph={status === "copied" ? "check" : "copy"}
        variant="glass"
        pressed={status === "copied"}
        onClick={copyEmail}
        className="w-full"
      />
      <p role="status" className="mt-2 min-h-5 text-sm text-fg-2">
        {status === "failed" ? failedLabel : ""}
      </p>
    </div>
  );
}
