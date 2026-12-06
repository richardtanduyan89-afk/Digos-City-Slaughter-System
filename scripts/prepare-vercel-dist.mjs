import fs from 'node:fs';

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist/build', { recursive: true });
fs.cpSync('public/build', 'dist/build', { recursive: true });

for (const file of [
    'favicon.ico',
    'favicon.svg',
    'apple-touch-icon.png',
    'robots.txt',
]) {
    if (fs.existsSync(`public/${file}`)) {
        fs.copyFileSync(`public/${file}`, `dist/${file}`);
    }
}
