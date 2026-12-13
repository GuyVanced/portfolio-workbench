export const REFERENCE_VRAM_GB = 24;

export interface SimulatorParams {
  sttChunkMs: number;
  ragTopK: number;
  quantBits: number;
}

export interface InferenceMetrics {
  ttfaMs: number;
  ragMs: number;
  llmTtftMs: number;
  ttsFirstChunkMs: number;
  vramGb: number;
  tokensPerSec: number;
  vramBudgetPct: number;
}

const QUANT_WEIGHTS_GB: Record<number, number> = {
  4: 4.6,
  8: 8.1,
  12: 11.8,
  16: 15.2,
};

function getBaseWeightsGb(quantBits: number): number {
  return QUANT_WEIGHTS_GB[quantBits] ?? 4.6 + (quantBits - 4) * 0.88;
}

export function calculateInferenceMetrics({
  sttChunkMs,
  ragTopK,
  quantBits,
}: SimulatorParams): InferenceMetrics {
  const ragMs = Math.round(28 + ragTopK * 9.5);
  const llmTtftMs = Math.round(95 + quantBits * 9 + ragTopK * 6.5);
  const ttsFirstChunkMs = 110;
  const ttfaMs = sttChunkMs + ragMs + llmTtftMs + ttsFirstChunkMs;

  const baseWeightsGb = getBaseWeightsGb(quantBits);
  const kvAndContextGb = ragTopK * 0.14;
  const vramGb = Number((baseWeightsGb + kvAndContextGb + 1.4).toFixed(2));
  const tokensPerSec = Number(
    Math.max(12, 92 - quantBits * 2.8 - ragTopK * 1.15).toFixed(1)
  );
  const vramBudgetPct = Number(
    Math.min(100, (vramGb / REFERENCE_VRAM_GB) * 100).toFixed(1)
  );

  return {
    ttfaMs,
    ragMs,
    llmTtftMs,
    ttsFirstChunkMs,
    vramGb,
    tokensPerSec,
    vramBudgetPct,
  };
}
