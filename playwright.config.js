const { defineConfig, devices } = require("@playwright/test");

// The site is served by the `web` service on host port 3000 in the Base44
// sandbox; BASE_URL overrides that when the tests run inside the compose
// network (http://web).
const baseURL = process.env.BASE_URL || "http://localhost:3000";

module.exports = defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "iphone-se-320", use: { ...devices["iPhone SE"] } },
    { name: "iphone-13-390", use: { ...devices["iPhone 13"] } },
    { name: "pixel-5-393", use: { ...devices["Pixel 5"] } },
  ],
});
