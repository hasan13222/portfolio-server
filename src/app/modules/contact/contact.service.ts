import config from "../../config";
import { escapeHtml, sendMail } from "../../utils/mailer";
import { ContactMessage } from "./contact.model";
import { TContactMessageInput } from "./contact.validation";

type TMessage = { name: string; email: string; message: string };

const notifyOwner = ({ name, email, message }: TMessage) =>
  sendMail({
    to: config.contact_to_email,
    replyTo: { name, address: email },
    subject: `Portfolio contact: ${name}`,
    text: `From: ${name} <${email}>\n\n${message}`,
    html: `<p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
<p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
  });

// Fixed text, nothing the visitor typed: the form takes any address, so the reply must not carry their content.
const AUTO_REPLY_TEXT = `Hi,

Thanks for getting in touch through my portfolio. I've received your message and will reply soon.

This is an automatic reply.`;

const sendAutoReply = (email: string) =>
  sendMail({
    to: email,
    subject: "Thanks for your message",
    text: AUTO_REPLY_TEXT,
    html: AUTO_REPLY_TEXT.split("\n\n").map((p) => `<p>${p}</p>`).join("\n"),
  });

/**
 * Saves the message first, so it is never lost, then emails the owner and auto-replies to the visitor.
 * A failed email does not fail the request: the message is stored and its flags record what went out.
 */
const submitContactMessage = async ({ name, email, message }: TContactMessageInput) => {
  const saved = await ContactMessage.create({ name, email, message });

  const [notified, autoReplied] = await Promise.allSettled([
    notifyOwner({ name, email, message }),
    sendAutoReply(email),
  ]);
  for (const result of [notified, autoReplied]) {
    if (result.status === "rejected") console.error("[contact] email failed:", result.reason?.message);
  }

  saved.notified = notified.status === "fulfilled";
  saved.autoReplied = autoReplied.status === "fulfilled";
  await saved.save();
  return saved;
};

export const contactServices = { submitContactMessage };
