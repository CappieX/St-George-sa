import type { CapabilityDefinition } from "./types";
import { pick, result } from "./support";

/**
 * Football banter (spec §8).
 *
 * This capability never supplies scores or personal remarks. It only marks the
 * turn as opinionated supporter talk so the personality layer can joke about
 * performances while the factual rules stay in force.
 */
export const footballBanter: CapabilityDefinition = {
  id: "football-banter",
  name: { am: "የእግር ኳስ ቀልድ", en: "Football banter" },
  description:
    "Playful rivalry talk about football performances. Never personal, and never a source of facts.",
  category: "assistant",
  version: "1.0.0",
  permissions: [],
  triggers: {
    am: ["ቀልድ", "ተቀናቃኝ", "ኢትዮጵያ ቡና", "መከላከያ"],
    en: ["banter", "rival", "rivals", "bunna", "ethiopia bunna", "joke about"],
  },
  tools: [
    {
      id: "banter_frame",
      name: "Frame banter",
      description: "Marks the reply as supporter opinion rather than a verified fact.",
      parameters: [],
    },
  ],
  availability: () => "available",
  execute(toolId, context) {
    const label = pick(context.locale, "የእግር ኳስ ቀልድ", "Football banter");
    if (toolId !== "banter_frame") {
      return result("football-banter", toolId, label, {
        ok: false,
        unavailable: ["Unknown tool."],
      });
    }
    return result("football-banter", toolId, label, {
      text: pick(
        context.locale,
        "ይህ የደጋፊ አስተያየት ነው፣ የተረጋገጠ እውነታ አይደለም። ቀልድ የሚሆነው በጨዋታ አፈጻጸምና በውድድር ላይ ብቻ ነው።",
        "This is supporter opinion, not a verified fact. Banter stays on performances and rivalries.",
      ),
    });
  },
};
