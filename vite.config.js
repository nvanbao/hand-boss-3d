import { defineConfig } from 'vite';
import { appShell } from './build/appShell.js';

export default defineConfig({
  plugins: [appShell()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: 'three-addons', test: /[\\/]three[\\/]examples[\\/]jsm[\\/]/, priority: 12 },
            { name: 'three-core', test: /[\\/]three[\\/]build[\\/]three\.core\.js$/, priority: 10 },
            { name: 'three', test: /[\\/]node_modules[\\/]three[\\/]/ },
            { name: 'mediapipe', test: /[\\/]@mediapipe[\\/]tasks-vision[\\/]/ }
          ]
        }
      }
    }
  },
  server: {
    host: true,
    port: 5173
  }
});
