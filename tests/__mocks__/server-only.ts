// tests/__mocks__/server-only.ts
// Vitest mock for the 'server-only' package.
// Next.js uses this to block client imports of server modules.
// In Vitest (node environment) we don't need that guard, so this is a no-op.
export {}
