module.exports = {
  moduleFileExtensions: ["js", "json", "ts"],
  rootDir: ".",
  testRegex: ".*\\.spec\\.ts$",
  transform: {
    "^.+\\.(t|j)s$": "ts-jest",
  },
  // Focus coverage on app logic (excludes entrypoints, migrations, and Nest glue modules)
  collectCoverageFrom: [
    "src/modules/**/*.ts",
    "src/config/**/*.ts",
    "!src/modules/**/*.module.ts",
    // CLI/bootstrap seeding: covered indirectly via integration, not useful for % gate
    "!src/modules/**/seeder/**",
  ],
  coverageDirectory: "./coverage",
  testEnvironment: "node",
  roots: ["<rootDir>/src/", "<rootDir>/tests/"],
  moduleNameMapper: {
    "^src/(.*)$": "<rootDir>/src/$1",
  },
  coveragePathIgnorePatterns: ["/node_modules/"],
  // Entity column `transform` branches are left to integration; all other app logic is gated here.
  coverageThreshold: {
    global: {
      statements: 90,
      lines: 90,
      functions: 85,
      branches: 78,
    },
  },
};
