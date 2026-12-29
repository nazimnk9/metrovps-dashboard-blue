import type { Route } from "next";

export interface Alert { text: string; href: Route }
export interface Summary { servers: number; online: number; tickets: number; due: number; balance: number; b2bBalance: number; twoFactor: boolean }
/** Something the user owns, reachable from the command menu. */
export interface OwnedLink { href: Route; label: string }
