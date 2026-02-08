import { writeFile, mkdir } from "fs/promises";
import { resolve, dirname } from "path";
import { getReportFooter, getReportHeader } from "./templates.js";

const REPORTS_DIR = resolve(process.cwd(), "data", "reports");

export async function writeReport(
  title: string,
  markdownContent: string,
  dateRange: { start: string; end: string }
): Promise<string> {
  await mkdir(REPORTS_DIR, { recursive: true });

  const sanitizedTitle = title.replace(/[^a-zA-Z0-9_-]/g, "_");
  const fileName = `${sanitizedTitle}.md`;
  const filePath = resolve(REPORTS_DIR, fileName);

  const fullContent =
    getReportHeader(title, dateRange) + markdownContent + getReportFooter();

  await writeFile(filePath, fullContent, "utf-8");

  return filePath;
}

export async function readReport(filePath: string): Promise<string> {
  const { readFile } = await import("fs/promises");
  return readFile(filePath, "utf-8");
}

export function getReportsDir(): string {
  return REPORTS_DIR;
}
