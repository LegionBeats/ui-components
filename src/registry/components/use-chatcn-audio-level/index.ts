import type { RegistryEntry } from "../../types";
import Demo from "./demo";
import hookSource from "./use-chatcn-audio-level.ts?raw";
import demoSource from "./demo.tsx?raw";

export const chatcnAudioLevel: RegistryEntry = {
  slug: "use-chatcn-audio-level",
  name: "Chatcn Audio Level",
  description: "A Web Audio hook for microphone and media levels, with smooth attack and release and frequency bands for visualizers.",
  category: "effects",
  dependencies: ["lucide-react"],
  shadcnCommand: "npx shadcn@latest add https://chatcn.dev/r/use-chatcn-audio-level.json",
  sourceUrl: "https://chatcn.dev/r/use-chatcn-audio-level.json",
  author: { name: "Chatcn", url: "https://chatcn.dev" },
  files: [
    { name: "use-chatcn-audio-level.ts", target: "hooks/use-chatcn-audio-level.ts", source: hookSource, language: "ts" },
    { name: "demo.tsx", target: "components/ui/chatcn-audio-level-demo.tsx", source: demoSource.replace('from "./use-chatcn-audio-level"', 'from "@/hooks/use-chatcn-audio-level"'), language: "tsx" },
  ],
  Preview: Demo,
  addedAt: "2026-12-15",
};