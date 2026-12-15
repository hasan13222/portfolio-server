import nodemailer, { SendMailOptions, Transporter } from 'nodemailer';
import config from '../config';

let transporter: Transporter | undefined;

// Created on first use, so a missing SMTP config fails a send instead of the whole app.
const getTransporter = () => {
  if (!config.smtp_user || !config.smtp_pass) {
    throw new Error('SMTP is not configured (SMTP_USER / SMTP_PASS)');
  }
  transporter ??= nodemailer.createTransport({
    host: config.smtp_host,
    port: config.smtp_port,
    secure: config.smtp_port === 465,
    auth: { user: config.smtp_user, pass: config.smtp_pass },
  });
  return transporter;
};

/**
 * Sends from the SMTP account. Gmail rewrites any other "from" address, so callers set replyTo instead.
 * Async so a missing config rejects the promise rather than throwing before callers can catch it.
 */
export const sendMail = async (options: Omit<SendMailOptions, 'from'>) =>
  getTransporter().sendMail({
    ...options,
    from: { name: config.contact_from_name, address: config.smtp_user as string },
  });

/** Escapes text for use inside HTML. */
export const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
