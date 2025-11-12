import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const isProduction = mode === 'production';
    
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react({
          // Enable React Fast Refresh in development
          fastRefresh: !isProduction,
          // Optimize JSX in production
          jsxRuntime: 'automatic'
        })
      ],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        // Optimize build output
        target: 'es2020',
        minify: 'terser',
        terserOptions: {
          compress: {
            drop_console: isProduction,
            drop_debugger: isProduction,
          },
        },
        // Enable code splitting
        rollupOptions: {
          output: {
            manualChunks: {
              // Vendor chunk for React and related libraries
              vendor: ['react', 'react-dom'],
              // Only include chunks for libraries that are actually imported
              // pdf: ['jspdf', 'html2canvas'],
              // docx: ['docx'],
            },
            // Optimize chunk file names
            chunkFileNames: (chunkInfo) => {
              const facadeModuleId = chunkInfo.facadeModuleId ? chunkInfo.facadeModuleId.split('/').pop()?.replace('.tsx', '').replace('.ts', '') : 'chunk';
              return `assets/${facadeModuleId}-[hash].js`;
            }
          }
        },
        // Increase chunk size warning limit for better optimization
        chunkSizeWarningLimit: 1000,
        // Enable source maps in development only
        sourcemap: !isProduction
      },
      // Optimize dependencies
      optimizeDeps: {
        include: [
          'react',
          'react-dom',
          'jspdf',
          'html2canvas',
          'docx'
        ],
        // Pre-bundle these dependencies
        force: isProduction
      },
      // Performance optimizations
      esbuild: {
        // Remove console logs in production
        drop: isProduction ? ['console', 'debugger'] : [],
        // Optimize for modern browsers
        target: 'es2020'
      }
    };
});
