"use client";
import { createContext, useContext, useState } from "react";
import { setNonce } from "get-nonce";

const NonceContext = createContext<string | undefined>(undefined);

/**
 * Hands the CSP nonce to client libraries that inject <style> elements (Radix).
 * Only the first value counts: the browser enforces the policy of the document it loaded, while
 * later server renders (actions, client navigation) carry nonces that document never allowed.
 */
export function NonceProvider({ nonce, children }: { nonce?: string; children: React.ReactNode }) {
  const [documentNonce] = useState(nonce);
  if (documentNonce && typeof window !== "undefined") setNonce(documentNonce);
  return <NonceContext.Provider value={documentNonce}>{children}</NonceContext.Provider>;
}

export const useNonce = () => useContext(NonceContext);
