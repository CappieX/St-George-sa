import type { CapabilityDefinition } from "./types";
import { pick, result } from "./support";

/**
 * Tactical analysis (spec §8).
 *
 * No confirmed lineup or live event feed is connected, so the capability
 * refuses to invent one and labels any discussion as general opinion.
 */
export const tacticalAnalysis: CapabilityDefinition = {
  id: "tactical-analysis",
  name: { am: "የታክቲክ ውይይት", en: "Tactical analysis" },
  description:
    "General tactical discussion. Confirmed lineups and live events are not available.",
  category: "analysis",
  version: "1.0.0",
  permissions: [],
  triggers: {
    am: ["ታክቲክ", "ስልት", "አሰላለፍ", "ፎርሜሽን"],
    en: ["tactic", "tactics", "tactical", "formation", "lineup"],
  },
  tools: [
    {
      id: "tactical_limits",
      name: "Tactical limits",
      description: "States that confirmed tactical data is not available.",
      parameters: [],
    },
  ],
  availability: () => "degraded",
  execute(toolId, context) {
    const label = pick(context.locale, "የታክቲክ ውይይት", "Tactical analysis");
    if (toolId !== "tactical_limits") {
      return result("tactical-analysis", toolId, label, {
        ok: false,
        unavailable: ["Unknown tool."],
      });
    }
    return result("tactical-analysis", toolId, label, {
      ok: false,
      text: pick(
        context.locale,
        "አጠቃላይ የታክቲክ ውይይት ብቻ ይቻላል። የተረጋገጠ አሰላለፍ ወይም የጨዋታ ክስተት የለም።",
        "Only a general tactical discussion is possible. There is no confirmed lineup or match event feed.",
      ),
      unavailable: [
        pick(
          context.locale,
          "የተረጋገጠ አሰላለፍና ቀጥታ የጨዋታ ክስተቶች አይገኙም። የታክቲክ አስተያየት እውነታ አይደለም።",
          "Confirmed lineups and live match events are unavailable. Tactical opinions are not facts.",
        ),
      ],
    });
  },
};
