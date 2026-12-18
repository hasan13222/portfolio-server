import { z } from "zod";

export const CHAT_MAX_MESSAGES = 20;
export const CHAT_MAX_CHARS = 1000;

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1, "Message is empty").max(CHAT_MAX_CHARS, `At most ${CHAT_MAX_CHARS} characters`),
});

// The client sends the recent history each time; the server keeps no chat state.
export const chatRequestSchema = z.object({
  messages: z
    .array(chatMessageSchema)
    .min(1, "Send at least one message")
    .max(CHAT_MAX_MESSAGES, `At most ${CHAT_MAX_MESSAGES} messages`)
    .refine((messages) => messages[messages.length - 1]?.role === "user", {
      message: "The last message must be from the user",
    }),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;
