import 'dotenv/config';
import { UPLOADS, OUTPUTS } from './config/paths.js';
import { loadConfig } from './config/env.js';
import { createApp } from './app.js';

let config;
try {
  config = loadConfig();
} catch (e) {
  console.error(`[captrix] ${e.message}`);
  process.exit(1);
}

process.on('unhandledRejection', (reason) => {
  console.error('[captrix] unhandled rejection:', reason);
});

const app = createApp(config);

app.listen(config.port, config.host, () => {
  console.log(`[captrix] backend listening on http://${config.host}:${config.port}`);
  console.log(`[captrix] uploads dir : ${UPLOADS}`);
  console.log(`[captrix] outputs dir : ${OUTPUTS}`);
  if (config.allowUnauthenticated) {
    console.warn(
      '[captrix] WARNING: ALLOW_UNAUTHENTICATED=true. Anyone who can reach this port can use the server.',
    );
  } else {
    console.log(`[captrix] verifying Firebase ID tokens for project ${config.projectId}`);
  }
});
