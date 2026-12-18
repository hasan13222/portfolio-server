import { describe, expect, it } from "vitest";
import { getChatModel } from "../src/app/modules/chat/chat.model-registry";
import AppError from "../src/app/errors/AppError";

// No network: building a model object doesn't call the provider.
describe("getChatModel", () => {
  it("builds the model named by a provider:model id", async () => {
    const model = await getChatModel("google:gemini-test-model");
    expect(typeof model).toBe("object");
    expect((model as { modelId: string }).modelId).toBe("gemini-test-model");
  });

  it.each([
    ["missing (CHAT_MODEL unset)", undefined],
    ["an unknown provider", "nope:some-model"],
    ["no provider prefix", "gemini-test-model"],
  ])("answers 503 'Chat is not configured' when the id is %s", async (_label, id) => {
    let error: unknown;
    try {
      await getChatModel(id);
    } catch (err) {
      error = err;
    }
    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ statusCode: 503, message: "Chat is not configured" });
  });
});
