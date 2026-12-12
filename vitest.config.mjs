// Plain-object config on purpose: avoids importing 'vitest/config' so the file
// resolves even when vitest is executed via npx without a local devDependency.
export default {
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
};
