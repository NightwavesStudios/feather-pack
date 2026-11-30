import type { Gear, Pack } from "../types";
import { normalizeGear, normalizePack } from "./library";

const SHARE_PARAM = "pack";

export interface SharedPack {
  pack: Pack;
  gear: Gear[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function encodeBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  const chunkSize = 0x8000;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Builds a self-contained link: the pack and its locker records live in the query string. */
export function buildShareUrl(pack: Pack, gear: Gear[]): string {
  const usedGearIds = new Set(
    pack.categories.flatMap((category) => category.items.map((item) => item.gearId)),
  );
  const payload = {
    v: 2,
    pack,
    gear: gear.filter((entry) => usedGearIds.has(entry.id)),
  };

  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set(SHARE_PARAM, encodeBase64Url(JSON.stringify(payload)));
  return url.toString();
}

export function readSharedPack(): SharedPack | null {
  let encoded: string | null = null;
  try {
    encoded = new URL(window.location.href).searchParams.get(SHARE_PARAM);
  } catch {
    return null;
  }
  if (!encoded) return null;

  try {
    const data: unknown = JSON.parse(decodeBase64Url(encoded));

    // v2: { v: 2, pack, gear }. Old links are the bare pack object.
    const rawPack = isRecord(data) && "pack" in data ? data.pack : data;
    const rawGear = isRecord(data) && Array.isArray(data.gear) ? data.gear : [];
    const pack = normalizePack(rawPack);
    if (!pack) return null;

    const gear = rawGear
      .map(normalizeGear)
      .filter((entry): entry is Gear => entry !== null);

    return { pack, gear };
  } catch {
    return null;
  }
}

export function clearSharedParam(): void {
  const url = new URL(window.location.href);
  if (!url.searchParams.has(SHARE_PARAM)) return;
  url.searchParams.delete(SHARE_PARAM);
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}
