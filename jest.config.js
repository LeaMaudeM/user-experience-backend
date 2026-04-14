import { createDefaultPreset } from "ts-jest";

const tsJestTransformCfg = createDefaultPreset().transform;

export default {
  testEnvironment: "node",
  transform: {
    ...tsJestTransformCfg,
    "^.+\\.tsx?$": ["ts-jest", { useESM: true }],
  },
  preset: "ts-jest/presets/default-esm",
  moduleNameMapper: { "^(\\.{1,2}/.*)\\.js$": "$1" },
  setupFiles: ["dotenv/config"],
  testPathIgnorePatterns: ["./dist"],
  moduleFileExtensions: ["ts", "js", "json", "node"],
  verbose: true,
};
