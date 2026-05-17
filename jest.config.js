module.exports = {
  testEnvironment: "node",
  moduleNameMapper: {
    obsidian: "<rootDir>/tests/__mocks__/obsidian.ts",
  },
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: "tsconfig.test.json",
      },
    ],
  },
};
