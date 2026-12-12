import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],base:'./',build:{chunkSizeWarningLimit:3500},server:{host:'127.0.0.1',port:8550,strictPort:true}});
