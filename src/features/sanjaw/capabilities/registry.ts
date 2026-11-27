import { clubCapabilities } from "./club";
import { footballCapabilities } from "./football";
import { footballBanter } from "./banter";
import { navigationCapabilities } from "./navigation";
import { tacticalAnalysis } from "./tactics";
import type {
  CapabilityAvailability,
  CapabilityConfig,
  CapabilityDefinition,
  RegisteredCapability,
} from "./types";

/**
 * Dynamic capability registry (spec §8).
 *
 * The orchestrator asks this registry who is enabled. It never contains a
 * hard-coded call list of its own. Enabling or disabling a capability is an
 * administrator action recorded in an audit log. New external operations still
 * have to be written and registered by a developer — nothing here accepts
 * model-authored code or permissions.
 */

const definitions: CapabilityDefinition[] = [
  ...clubCapabilities,
  ...footballCapabilities,
  ...navigationCapabilities,
  footballBanter,
  tacticalAnalysis,
];

const config = new Map<string, CapabilityConfig>(
  definitions.map((definition) => [
    definition.id,
    { id: definition.id, enabled: true, settings: {} },
  ]),
);

const audit: { at: string; id: string; enabled: boolean; note: string }[] = [];

function record(id: string, enabled: boolean, note: string): void {
  audit.push({ at: new Date().toISOString(), id, enabled, note });
  if (audit.length > 200) audit.shift();
}

export function listCapabilities(): RegisteredCapability[] {
  return definitions.map((definition) => {
    const entry = config.get(definition.id);
    return {
      definition,
      enabled: entry?.enabled ?? false,
      settings: entry?.settings ?? {},
    };
  });
}

/** Enabled capabilities, in registration order. */
export function listEnabledCapabilities(): CapabilityDefinition[] {
  return listCapabilities()
    .filter((entry) => entry.enabled)
    .map((entry) => entry.definition);
}

export function getCapability(id: string): RegisteredCapability | undefined {
  return listCapabilities().find((entry) => entry.definition.id === id);
}

/**
 * Administrator toggle. Unknown ids are rejected so a model, or a bad request,
 * cannot invent a capability.
 */
export function setCapabilityEnabled(
  id: string,
  enabled: boolean,
  note = enabled ? "capability enabled" : "capability disabled",
): boolean {
  const entry = config.get(id);
  if (!entry) return false;
  entry.enabled = enabled;
  record(id, enabled, note);
  return true;
}

export function getCapabilityAudit(): readonly {
  at: string;
  id: string;
  enabled: boolean;
  note: string;
}[] {
  return audit;
}

/** Availability that cannot throw into the status endpoint. */
export function safeAvailability(
  definition: CapabilityDefinition,
): CapabilityAvailability {
  try {
    return definition.availability();
  } catch {
    return "unavailable";
  }
}
