import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join((process.cwd(), '.env')) });
export default {
  port: process.env.PORT,
  database_url: process.env.DB_URL,
  bcrypt_salt_rounds: process.env.SALT,
  node_env: process.env.NODE_ENV,
  access_token_secret: process.env.ACCESS_TOKEN_SECRET_KEY,
  refresh_token_secret: process.env.ACCESS_TOKEN_SECRET_KEY,
  access_token_expires_in: process.env.ACCESS_TOKEN_EXPIRY_TIME,
  refresh_token_expires_in: process.env.ACCESS_TOKEN_EXPIRY_TIME,
  stripe_secret: process.env.STRIPE_SECRET_KEY,
  // Contact form mail (Gmail SMTP with an App Password).
  smtp_host: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtp_port: Number(process.env.SMTP_PORT) || 465,
  smtp_user: process.env.SMTP_USER,
  smtp_pass: process.env.SMTP_PASS,
  contact_to_email: process.env.CONTACT_TO_EMAIL || process.env.SMTP_USER,
  contact_from_name: process.env.CONTACT_FROM_NAME || 'Portfolio',
  // Chat assistant: "provider:model", e.g. "google:gemini-2.5-flash". Change it to switch models, no code change.
  // Each provider reads its own key env var (Gemini: GOOGLE_GENERATIVE_AI_API_KEY).
  chat_model: process.env.CHAT_MODEL,
};
