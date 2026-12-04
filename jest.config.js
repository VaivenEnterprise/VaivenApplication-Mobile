/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  // Solo pruebas de la app; .github/scripts usa node:test y no corre aquí.
  roots: ['<rootDir>/src'],
  // Art. IX: cobertura mínima del 80 %. Desde el 2026-12-04 se mide TODO el código de la app
  // (antes solo src/lib y los hooks, 021-T007). Solo quedan fuera las pruebas y sus utilidades.
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!**/*.d.ts', '!**/*.test.{ts,tsx}', '!src/test/**'],
  // Medir todo el código hace más lentas las pruebas de punta a punta.
  testTimeout: 60_000,
  // La mitad de los núcleos: con todos a la vez las pruebas de punta a punta agotan su tiempo.
  maxWorkers: '50%',
  coverageThreshold: {
    global: { statements: 80, branches: 80, functions: 80, lines: 80 },
  },
};
