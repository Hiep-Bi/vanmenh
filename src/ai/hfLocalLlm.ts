import { env, pipeline } from "@huggingface/transformers";

// Ensure browser-only Hugging Face Hub loading with Cache API (zero API key!)
env.allowLocalModels = false;
env.useBrowserCache = true;

export const HF_OPEN_SOURCE_MODEL_ID = "onnx-community/Qwen2.5-0.5B-Instruct";

export type LocalLlmStatus = "idle" | "loading" | "ready" | "error";

type GeneratorFn = (
  messages: Array<{ role: "system" | "user"; content: string }>,
  options: Record<string, unknown>
) => Promise<Array<{ generated_text: Array<{ role: string; content: string }> | string }>>;

let generatorInstance: GeneratorFn | null = null;
let loadingPromise: Promise<GeneratorFn> | null = null;

export function isLocalLlmReady(): boolean {
  return generatorInstance !== null;
}

export async function loadHuggingFaceModel(
  onProgress?: (pct: number, fileLabel: string) => void
): Promise<void> {
  if (generatorInstance) return;
  if (!loadingPromise) {
    loadingPromise = (async () => {
      const hasWebGpu =
        typeof navigator !== "undefined" &&
        "gpu" in navigator &&
        Boolean((navigator as Navigator & { gpu?: unknown }).gpu);

      const created = await pipeline("text-generation", HF_OPEN_SOURCE_MODEL_ID, {
        dtype: "q4",
        device: hasWebGpu ? "webgpu" : "wasm",
        progress_callback: (info: { status?: string; progress?: number; file?: string }) => {
          if (onProgress && typeof info.progress === "number") {
            onProgress(Math.round(info.progress), info.file || "Qwen2.5-0.5B-Instruct");
          }
        },
      });
      generatorInstance = created as unknown as GeneratorFn;
      return generatorInstance;
    })().catch((err) => {
      loadingPromise = null;
      throw err;
    });
  }
  await loadingPromise;
}

export async function generateHuggingFaceCommentary(params: {
  topic: string;
  contextSummary: string;
  userQuestion?: string;
}): Promise<string | null> {
  if (!generatorInstance) return null;

  try {
    const output = await generatorInstance(
      [
        {
          role: "system",
          content:
            "Bạn là cố vấn huyền học Đông Phương tại Thiên Cơ Các. Hãy viết đúng 2-3 câu lời khuyên tiếng Việt trang nhã, sâu sắc, tích cực và thực tế.",
        },
        {
          role: "user",
          content: `Chủ đề: ${params.topic}\nDữ liệu đã phân tích: ${params.contextSummary}\n${
            params.userQuestion ? `Câu hỏi của người xem: ${params.userQuestion}\n` : ""
          }Hãy viết 2-3 câu lời khuyên trọng tâm bằng tiếng Việt.`,
        },
      ],
      {
        max_new_tokens: 140,
        do_sample: true,
        temperature: 0.7,
        top_p: 0.9,
      }
    );

    const first = output?.[0]?.generated_text;
    if (Array.isArray(first)) {
      const assistantMsg = first[first.length - 1];
      return assistantMsg?.content?.trim() || null;
    }
    if (typeof first === "string") {
      return first.trim();
    }
    return null;
  } catch {
    return null;
  }
}
