import type { LanguageModel } from "ai" with { "resolution-mode": "import" };
import { google } from "@ai-sdk/google";
import { createProviderRegistry, type LanguageModel } from "ai";
import { StatusCodes } from "http-status-codes";
import config from "../../config";
import AppError from "../../errors/AppError";

/**
 * Every provider the chat can use. CHAT_MODEL ("provider:model") picks one at runtime.
 * To add a provider: `npm i @ai-sdk/<provider>`, add it here, and set its key env var.
 *
 * `ai` and `@ai-sdk/*` are ES modules only. Load them with import(), never a static import:
 * Vercel's runtime can't require() an ES module (ERR_REQUIRE_ESM), and this build is CommonJS.
 */
let registry: Promise<{ languageModel: (id: `google:${string}`) => LanguageModel }> | undefined;
const getProviders = () =>
  (registry ??= Promise.all([import("ai"), import("@ai-sdk/google")]).then(([{ createProviderRegistry }, { google }]) =>
    createProviderRegistry({ google }),
  ));

/**
 * The model named by CHAT_MODEL. Checked per request, not at startup, so a missing or
 * wrong value turns off only the chat (503) and leaves the rest of the API working.
 */
export const getChatModel = async (modelId = config.chat_model): Promise<LanguageModel> => {
  if (!modelId) {
    throw new AppError(StatusCodes.SERVICE_UNAVAILABLE, "Chat is not configured");
  }
  const providers = await getProviders();
  try {
    return providers.languageModel(modelId as `google:${string}`);
  } catch {
    throw new AppError(StatusCodes.SERVICE_UNAVAILABLE, "Chat is not configured");
  }
};
