import { model, Schema } from "mongoose";

const contactMessageSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    // Whether the notification to the owner and the auto-reply to the visitor went out.
    notified: { type: Boolean, default: false },
    autoReplied: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const ContactMessage = model("ContactMessage", contactMessageSchema, "contact_messages");
