import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';

export default defineConfig({
 root: fileURLToPath(new URL('./pages',import.meta.url)),
 base: './',
 publicDir: fileURLToPath(new URL('./public',import.meta.url)),
 plugins:[react()],
 build:{outDir:fileURLToPath(new URL('./dist-pages',import.meta.url)),emptyOutDir:true,rollupOptions:{input:{home:fileURLToPath(new URL('./pages/index.html',import.meta.url)),gallery:fileURLToPath(new URL('./pages/gallery/index.html',import.meta.url))}}}
});
