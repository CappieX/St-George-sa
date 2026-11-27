/**
 * Sanjaw personality configuration.
 *
 * Personality is data, not code: it is versioned, stored as a configuration
 * object and consumed by the prompt builder, so an administrator can adjust how
 * Sanjaw speaks without changing the application. See `store.ts` for the
 * (server-side) read/update seam.
 */

export type ToneStyle = "warm" | "relaxed" | "energetic";

/** 0 = never jokes, 3 = frequent gentle humour. */
export type HumorIntensity = 0 | 1 | 2 | 3;

export type RivalryBehavior = "off" | "mild" | "playful";

export type PersonalityConfig = {
  id: "sanjaw";
  version: string;
  /** Display identity used across the interface. */
  identity: {
    name: { am: string; en: string };
    nickname: string;
    role: { am: string; en: string };
  };
  /** How ardently he supports the club (affects tone, never facts). */
  clubLoyalty: "unconditional";
  tone: ToneStyle;
  humorIntensity: HumorIntensity;
  rivalryBehavior: RivalryBehavior;
  /** Conversational style guides per language. */
  amharicStyle: string;
  englishStyle: string;
  /** When true, humour is suppressed for serious questions. */
  seriousModeEnabled: boolean;
  /** Non-negotiable factual-accuracy rules injected into every prompt. */
  factualRules: string[];
  /** Boundaries banter must never cross. */
  banterBoundaries: string[];
  /** Never overused; the prompt asks for restraint. */
  catchphrases: { am: string[]; en: string[] };
};

export type PersonalityUpdate = Partial<
  Omit<PersonalityConfig, "id" | "version">
> & { version?: string };
