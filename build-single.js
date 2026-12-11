#!/usr/bin/env node
/* Builds dist/expansion-guide.html: the whole site in one file (styles and scripts inlined).
   The single file runs without a server; the AI consultant uses guide-search mode and video lessons link to YouTube. */
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const pub = path.join(root, 'public');
let html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet" href="css\/styles\.css">/, () => '<style>\n' + fs.readFileSync(path.join(pub, 'css/styles.css'), 'utf8') + '\n</style>');
html = html.replace(/<script src="(js\/[a-z0-9-]+\.js)"><\/script>/g, (m, src) => '<script>\n' + fs.readFileSync(path.join(pub, src), 'utf8').replace(/<\/script/gi, '<\\/script') + '\n</script>');
html = html.replace('<script>\n', '<script>window.EG_BUILD = "single";</script>\n<script>\n');
if (/src="js\//.test(html) || /href="css\//.test(html)) throw new Error('Something was not inlined');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', 'expansion-guide.html');
fs.writeFileSync(out, html);
console.log('Wrote ' + path.relative(root, out) + ' (' + Math.round(html.length / 1024) + ' KB)');
