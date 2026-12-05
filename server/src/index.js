import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp({ env });

if (!process.env.VERCEL && !process.env.VERCEL_ENV) {
  const server = app.listen(env.port, () => {
    console.log(
      `[${env.serviceName}] listening on port ${env.port} (${env.nodeEnv})`
    );
  });

  function shutdown(signal) {
    console.log(`[${env.serviceName}] received ${signal}, shutting down...`);
    server.close(() => {
      process.exit(0);
    });
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

export default app;
