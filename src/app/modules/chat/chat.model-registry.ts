import { google } from "@ai-sdk/google";
import { createProviderRegistry, type LanguageModel } from "ai";
import { StatusCodes } from "http-status-codes";
import config from "../../config";
import AppError from "../../errors/AppError";

/**
 * Every provider the chat can use. CHAT_MODEL ("provider:model") picks one at runtime.
 * To add a provider: `npm i @ai-sdk/<provider>`, add it here, and set its key env var.
 */
export const chatProviders = createProviderRegistry({ google });

/**
 * The model named by CHAT_MODEL. Checked per request, not at startup, so a missing or
 * wrong value turns off only the chat (503) and leaves the rest of the API working.
 */
export const getChatModel = (modelId = config.chat_model): LanguageModel => {
  if (!modelId) {
    throw new AppError(StatusCodes.SERVICE_UNAVAILABLE, "Chat is not configured");
  }
  try {
    return chatProviders.languageModel(modelId as `google:${string}`);
  } catch {
    throw new AppError(StatusCodes.SERVICE_UNAVAILABLE, "Chat is not configured");
  }
};
