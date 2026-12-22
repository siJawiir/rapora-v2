import { createDeepSeek } from "@ai-sdk/deepseek";
import { generateText, Output } from "ai";
import { type z } from "zod";
import {
  depseudonymizeValue,
  pseudonymizeNames,
} from "@/server/ai/pseudonymizer";

export type SchoolAiTone = "NETRAL" | "ISLAMI" | "KRISTIANI" | "HANGAT_PAUD";

export const TONE_INSTRUCTIONS: Record<SchoolAiTone, string> = {
  NETRAL:
    "Gunakan Bahasa Indonesia baku yang sopan, positif, konstruktif, dan memotivasi tanpa format markdown.",
  ISLAMI:
    "Gunakan Bahasa Indonesia baku yang sopan, positif, konstruktif, dan bernuansa Islami (misalnya menyertakan ungkapan syukur seperti Alhamdulillah secara wajar) tanpa format markdown.",
  KRISTIANI:
    "Gunakan Bahasa Indonesia baku yang sopan, positif, konstruktif, dan penuh kasih serta rasa syukur tanpa format markdown.",
  HANGAT_PAUD:
    "Gunakan Bahasa Indonesia yang hangat, ramah orang tua, deskriptif, individual (tidak membandingkan dengan anak lain), dan fokus pada kemajuan serta potensi anak tanpa format markdown.",
};

function getDeepSeekProvider(): ReturnType<typeof createDeepSeek> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error(
      "DEEPSEEK_API_KEY belum dikonfigurasi pada environment variables."
    );
  }
  return createDeepSeek({ apiKey });
}

export function getDefaultAiModel(): {
  provider: string;
  modelId: string;
  model: ReturnType<ReturnType<typeof createDeepSeek>>;
} {
  const deepseek = getDeepSeekProvider();
  const modelId = process.env.AI_DEFAULT_MODEL ?? "deepseek-chat";
  return {
    provider: "deepseek",
    modelId,
    model: deepseek(modelId),
  };
}

export async function generateStructuredAi<TSchema extends z.ZodType>(args: {
  system: string;
  prompt: string;
  schema: TSchema;
  piiEntities?: { role: "SISWA" | "GURU" | "WALI"; name: string }[];
  timeoutMs?: number;
}): Promise<{
  output: z.infer<TSchema>;
  provider: string;
  modelId: string;
  tokensIn: number;
  tokensOut: number;
  latencyMs: number;
}> {
  const startedAt = Date.now();
  const { provider, modelId, model } = getDefaultAiModel();

  const { sanitized, map } = pseudonymizeNames(
    args.prompt,
    args.piiEntities ?? []
  );

  const result = await generateText({
    model,
    system: args.system,
    prompt: sanitized,
    output: Output.object({ schema: args.schema }),
    abortSignal: AbortSignal.timeout(args.timeoutMs ?? 15_000),
    maxRetries: 1,
  });

  const restored = depseudonymizeValue(result.output, map);
  const parsed = args.schema.parse(restored);

  return {
    output: parsed,
    provider,
    modelId,
    tokensIn: result.usage.inputTokens ?? 0,
    tokensOut: result.usage.outputTokens ?? 0,
    latencyMs: Date.now() - startedAt,
  };
}
