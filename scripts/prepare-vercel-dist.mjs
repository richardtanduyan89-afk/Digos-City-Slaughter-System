import fs from 'node:fs';
import path from 'node:path';

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist', { recursive: true });

const skip = new Set(['index.php', '.htaccess', 'storage']);

for (const entry of fs.readdirSync('public')) {
    if (skip.has(entry)) continue;
    fs.cpSync(path.join('public', entry), path.join('dist', entry), {
        recursive: true,
    });
}
