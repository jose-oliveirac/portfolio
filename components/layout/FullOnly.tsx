"use client";

import { usePathname } from "next/navigation";

/**
 * Shows its children only on the full (instrument) version of the site. The simple version
 * at /[locale]/simple is plain text and has no navbar or footer plate.
 */
export function FullOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.endsWith("/simple")) return null;
  return children;
}
