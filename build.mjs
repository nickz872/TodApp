import { copyFile, mkdir } from 'node:fs/promises';

const out = new URL('./dist/', import.meta.url);
await mkdir(out, { recursive: true });
for (const name of ['index.html', 'styles.css', 'app.js']) {
  await copyFile(new URL(name, import.meta.url), new URL(name, out));
}
