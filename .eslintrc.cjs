module.exports = {
  root: true,
  parser: "@typescript-eslint/parser",
  plugins: {
    "@typescript-eslint": "@typescript-eslint/eslint-plugin",
  },
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
  ],
  env: {
    browser: true,
    node: true,
    es2024: true,
  },
  settings: {
    react: {
      version: "detect",
    },
  },
  rules: {
    "@typescript-eslint/no-unused-vars": [
      "error",
      { argsIgnorePattern: "^_" }
    ],
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-require-imports": "off",
  },
};