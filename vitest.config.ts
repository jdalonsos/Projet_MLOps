import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    // Environnement Node.js — pas de DOM nécessaire pour les tests unitaires
    environment: 'node',
    // Patterns de fichiers de tests
    include: ['**/*.test.ts', '**/*.property.test.ts'],
    // Exclure node_modules et .next
    exclude: ['node_modules/**', '.next/**'],
  },
  resolve: {
    // Alias @/ pour correspondre à tsconfig.json
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
})
