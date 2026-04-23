module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(js|jsx)$': 'babel-jest',
  },
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': '<rootDir>/src/__tests__/__mocks__/styleMock.cjs',
  },
  collectCoverageFrom: [
    'src/lib/**/*.js',
    '!src/lib/pdfExport.js',
    '!src/lib/analytics.js',
  ],
  coverageThreshold: {
    global: {
      lines: 65,
    },
  },
}
