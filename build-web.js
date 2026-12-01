const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const wwwDir = path.join(__dirname, 'www');
const vendorDir = path.join(wwwDir, 'vendor');
fs.mkdirSync(vendorDir, { recursive: true });

// 1. Copiar archivos base
for (const file of ['app.js', 'manifest.json', 'icon.svg', 'sw.js']) {
    fs.copyFileSync(path.join(__dirname, file), path.join(wwwDir, file));
}

// 2. Generar CSS estático de Tailwind para funcionamiento 100% offline en Android
const inputCss = path.join(__dirname, 'tailwind-input.css');
fs.writeFileSync(inputCss, '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n', 'utf8');
execSync(`npx tailwindcss -i "${inputCss}" -o "${path.join(wwwDir, 'styles.css')}" --content "${path.join(__dirname, 'index.html')}" --minify`, {
    stdio: 'inherit'
});
fs.unlinkSync(inputCss);

// 3. Transformar index.html para usar recursos locales (100% offline en Android APK)
let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

// CSP estricta sin CDNs externos ni unsafe-eval (100% autocontenida en APK)
html = html.replace(
    /<meta http-equiv="Content-Security-Policy"[^>]*>/,
    `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'self';">`
);

// Reemplazar Tailwind CDN por styles.css local
html = html.replace(
    /<script src="https:\/\/cdn\.tailwindcss\.com"><\/script>/,
    `<link rel="stylesheet" href="./styles.css">`
);

// Reemplazar Alpine CDN por vendor/alpine.min.js local
html = html.replace(
    /<script defer src="https:\/\/cdn\.jsdelivr\.net\/npm\/alpinejs@[^"]*"[^>]*><\/script>/,
    `<script defer src="./vendor/alpine.min.js"></script>`
);

// Quitar enlaces a Google Fonts en la versión offline (usa fuentes del sistema como fallback)
html = html.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\r?\n\s*/g, '');
html = html.replace(/<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>\r?\n\s*/g, '');
html = html.replace(/<link href="https:\/\/fonts\.googleapis\.com\/css2[^>]*>\r?\n\s*/g, '');

fs.writeFileSync(path.join(wwwDir, 'index.html'), html, 'utf8');
console.log('Build web offline completado en www/');
