// jest.config.js
const nextJest = require('next/jest');

const createJestConfig = nextJest({
  dir: './',
});

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    // 移除或注释掉 react-syntax-highlighter 的映射
    // 'react-syntax-highlighter': '<rootDir>/__mocks__/react-syntax-highlighter.js',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(react-syntax-highlighter)/)',
  ],
  testMatch: [
    '**/*.test.tsx',
    '**/*.test.ts'
  ],
};

module.exports = createJestConfig(customJestConfig);