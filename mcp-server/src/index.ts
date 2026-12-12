import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { chromium } from "playwright";
import { exec } from "child_process";
import { promisify } from "util";
import * as fs from "fs/promises";
import * as path from "path";

const execAsync = promisify(exec);

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

const server = new McpServer({
  name: "tricentis-agentic-qa-mcp",
  version: "1.2.0",
});

// Tool 1: Inspect the live page accessibility tree for planning and locator healing.
server.tool(
  "inspect_dom",
  "Navigates to a URL and returns its accessibility tree snapshot for test planning or locator healing.",
  {
    url: z.string().url().describe("Target URL to inspect"),
  },
  async ({ url }) => {
    const browser = await chromium.launch({ headless: true });
    try {
      const page = await browser.newPage();
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
      const snapshot = await page.locator("body").ariaSnapshot();
      return {
        content: [
          {
            type: "text",
            text: `Accessibility Snapshot for ${url}:\n\n${snapshot}`,
          },
        ],
      };
    } catch (error: unknown) {
      return {
        content: [
          {
            type: "text",
            text: `DOM Inspection Error: ${getErrorMessage(error)}`,
          },
        ],
        isError: true,
      };
    } finally {
      await browser.close();
    }
  },
);

// Tool 2: Run tests in parallel by scenario and browser from src/test-cases.
server.tool(
  "run_playwright_test",
  "Runs Playwright tests in src/test-cases for a specific file and browser project.",
  {
    testPath: z
      .string()
      .describe("Path to test spec (e.g., src/test-cases/demo_test.spec.ts)"),
    project: z
      .enum(["Chromium", "Firefox", "WebKit", "all"])
      .default("all")
      .describe("Target browser project"),
  },
  async ({ testPath, project }) => {
    const projectFlag = project === "all" ? "" : `--project=${project}`;
    try {
      const { stdout, stderr } = await execAsync(
        `npx playwright test ${testPath} ${projectFlag} --reporter=list`,
        { cwd: process.cwd() },
      );
      return {
        content: [
          {
            type: "text",
            text: `Test Passed (${project}):\n${stdout}\n${stderr}`,
          },
        ],
      };
    } catch (error: unknown) {
      const stdout =
        error instanceof Error &&
        "stdout" in error &&
        typeof error.stdout === "string"
          ? error.stdout
          : "";
      const stderr =
        error instanceof Error &&
        "stderr" in error &&
        typeof error.stderr === "string"
          ? error.stderr
          : getErrorMessage(error);
      return {
        content: [
          {
            type: "text",
            text: `Test Failed (${project}):\n${stdout}\n${stderr}`,
          },
        ],
        isError: true,
      };
    }
  },
);

// Tool 3: Analyze cross-browser and flaky test reports for reporting and healing.
server.tool(
  "analyze_test_report",
  "Parses test-results/results.json to summarize pass/fail/flaky metrics across browsers.",
  {},
  async () => {
    const reportPath = path.resolve(process.cwd(), "test-results/results.json");
    try {
      const rawData = await fs.readFile(reportPath, "utf-8");
      const report = JSON.parse(rawData);
      const stats = report.stats || {};

      return {
        content: [
          {
            type: "text",
            text: `Execution Stats:\nExpected (Passed): ${stats.expected || 0}\nUnexpected (Failed): ${stats.unexpected || 0}\nFlaky: ${stats.flaky || 0}\nSkipped: ${stats.skipped || 0}\n\nDetails:\n${rawData.slice(0, 7000)}`,
          },
        ],
      };
    } catch (error: unknown) {
      return {
        content: [
          {
            type: "text",
            text: `Report Read Error: ${getErrorMessage(error)}. Run tests first to generate results.json.`,
          },
        ],
        isError: true,
      };
    }
  },
);

// Tool 4: Check the GitHub Actions workflow and Playwright config for CI failures.
server.tool(
  "inspect_ci_config",
  "Reads .github/workflows/playwright.yml and playwright.config.ts to diagnose CI/CD job failures.",
  {},
  async () => {
    try {
      const config = await fs.readFile(
        path.resolve(process.cwd(), "playwright.config.ts"),
        "utf-8",
      );
      let workflow = "Workflow file not found.";
      try {
        workflow = await fs.readFile(
          path.resolve(process.cwd(), ".github/workflows/playwright.yml"),
          "utf-8",
        );
      } catch {
        // Continue when the optional workflow file is unavailable.
      }

      return {
        content: [
          {
            type: "text",
            text: `=== playwright.config.ts ===\n${config}\n\n=== .github/workflows/playwright.yml ===\n${workflow}`,
          },
        ],
      };
    } catch (error: unknown) {
      return {
        content: [
          {
            type: "text",
            text: `CI Config Read Error: ${getErrorMessage(error)}`,
          },
        ],
        isError: true,
      };
    }
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Tricentis Multi-Agent MCP Server running on stdio...");
}

main().catch((err) => {
  console.error("Fatal MCP Error:", err);
  process.exit(1);
});
