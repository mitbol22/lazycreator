import { app } from './server/app';
import { startScheduler } from './server/scheduler/worker';
import { CONFIG, DATA_DIR, getLanIPs } from './lib/config';

startScheduler();

Bun.serve({
  fetch: app.fetch,
  port: CONFIG.port,
  hostname: CONFIG.host,
});

console.log('🚀 LazyCreator is running');
console.log(`   Local:  http://127.0.0.1:${CONFIG.port}`);

const phoneUrls = getLanIPs().map((ip) => `http://${ip}:${CONFIG.port}`);

if (CONFIG.lan) {
  if (phoneUrls.length) {
    console.log(`   Phone:  ${phoneUrls.join('   or   ')}`);
    console.log('   → Connect your phone to the same Wi-Fi and open the URL above.');
  } else {
    console.log('   Phone:  (no LAN IP detected — check your network connection)');
  }
} else {
  console.log('   Phone access is OFF — restart with `bun run start:lan` to use it on your phone.');
}

console.log(`   Data:   ${DATA_DIR}`);
