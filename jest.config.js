// For a detailed explanation regarding each configuration property, visit:
// https://jestjs.io/docs/en/configuration.html

module.exports = {
  // The directory where Jest should output its coverage files
  coverageDirectory: 'coverage',

  // Files for which coverage is collected, whichever project runs
  collectCoverageFrom: ['index.js', 'lib/**/*.js'],

  // An object that configures minimum threshold enforcement for coverage results
  coverageThreshold: {
    // NOTE: those thresholds should never be lowered
    global: {
      statements: 90,
      branches: 90,
      functions: 90,
      lines: 90,
    },
  },

  // Unit tests run without network nor credentials; integration tests call the real API (test/integration/config_test.js)
  projects: [
    {
      displayName: 'unit',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/test/unit/*.test.js'],
    },
    {
      displayName: 'integration',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/test/integration/*.test.js'],
    },
  ],
};
