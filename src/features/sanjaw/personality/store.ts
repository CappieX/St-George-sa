import type { PersonalityConfig, PersonalityUpdate } from "./config";
import { defaultPersonality } from "./default";

/**
 * Server-side personality store.
 *
 * Holds the active config in memory for the process and exposes a
 * read/update/reset seam so an administrator can change Sanjaw's personality
 * (or its version) without a code change. A production deployment would persist
 * this and record an audit entry on every change.
 */

let active: PersonalityConfig = defaultPersonality;
const auditLog: { at: string; version: string; note: string }[] = [];

export function getPersonality(): PersonalityConfig {
  return active;
}

export function getPersonalityVersion(): string {
  return active.version;
}

/** Applies a partial update, bumping the version and recording an audit entry. */
export function updatePersonality(
  update: PersonalityUpdate,
  note = "personality updated",
): PersonalityConfig {
  active = {
    ...active,
    ...update,
    identity: { ...active.identity, ...(update.identity ?? {}) },
    catchphrases: { ...active.catchphrases, ...(update.catchphrases ?? {}) },
    version: update.version ?? bumpVersion(active.version),
  };
  auditLog.push({ at: new Date().toISOString(), version: active.version, note });
  if (auditLog.length > 100) auditLog.shift();
  return active;
}

export function resetPersonality(): PersonalityConfig {
  active = defaultPersonality;
  auditLog.push({
    at: new Date().toISOString(),
    version: active.version,
    note: "personality reset to default",
  });
  return active;
}

export function getPersonalityAudit(): readonly {
  at: string;
  version: string;
  note: string;
}[] {
  return auditLog;
}

function bumpVersion(version: string): string {
  const parts = version.split(".").map((part) => Number.parseInt(part, 10));
  const [major = 1, minor = 0, patch = 0] = parts;
  return `${major}.${minor}.${patch + 1}`;
}
