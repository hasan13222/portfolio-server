import app from './app';
import appConfig from './app/config';
import mongoose from 'mongoose';
import { Server } from 'http';

// Read by Vercel at build time: allow up to 60 s per request (the chat's model calls can be slow).
// The chat stops itself sooner (CHAT_TIMEOUT_MS in chat.service.ts).
export const config = { maxDuration: 60 };

let server: Server;
main().catch((err) => console.log(err));

async function main() {
  try {
    await mongoose.connect(appConfig.database_url as string);

    server = app.listen(appConfig.port, () => {
      console.log(`Portfolio is listening on port ${appConfig.port}`);
    });
  } catch (error) {
    console.log({
      project_url: 'process.cwd()',
      message: 'failed to connect',
      error: error,
    });
  }
}

process.on('unhandledRejection', () => {
  console.log('unhandledRejection. shutting down server');
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  }
  process.exit(1);
});

process.on('uncaughtException', () => {
  console.log('uncaughtException. shutting down');
  process.exit(1);
});

// Promise.reject();
// console.log(x)
