export type {
  PersonalityConfig,
  PersonalityUpdate,
  ToneStyle,
  HumorIntensity,
  RivalryBehavior,
} from "./config";
export { defaultPersonality } from "./default";
export {
  getPersonality,
  getPersonalityVersion,
  updatePersonality,
  resetPersonality,
  getPersonalityAudit,
} from "./store";
export { buildSystemPrompt, type SystemPromptInput } from "./prompt";
