import { defineConfig } from 'vitest/config';

// Las pruebas de la web se corren desde web/.
export default defineConfig({
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
});
