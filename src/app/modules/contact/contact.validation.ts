import { z } from "zod";

export const contactMessageSchema = z.object({
  // No line breaks: the name goes into the email subject.
  name: z.string().trim().min(1, "Name is required").max(100).regex(/^[^\r\n]*$/, "Name must be one line"),
  email: z.string().trim().max(254).email("Enter a valid email address"),
  message: z.string().trim().min(1, "Message is required").max(5000),
  // Honeypot: hidden on the site, so only bots fill it in.
  website: z.string().optional(),
});

export type TContactMessageInput = z.infer<typeof contactMessageSchema>;
