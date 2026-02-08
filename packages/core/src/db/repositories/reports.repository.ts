import { getReportsMetaDb } from "../database.js";
import type { ReportMeta } from "../../types/agent.js";
import { v4 as uuidv4 } from "uuid";

const REPORTS_PATH = "/reports";

export async function getAllReports(): Promise<ReportMeta[]> {
  const db = getReportsMetaDb();
  try {
    const data = await db.getData(REPORTS_PATH);
    const reports = Object.values(data) as ReportMeta[];
    return reports.sort(
      (a, b) =>
        new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
    );
  } catch {
    return [];
  }
}

export async function getReport(id: string): Promise<ReportMeta | null> {
  const db = getReportsMetaDb();
  try {
    return await db.getData(`${REPORTS_PATH}/${id}`);
  } catch {
    return null;
  }
}

export async function saveReportMeta(
  meta: Omit<ReportMeta, "id">
): Promise<ReportMeta> {
  const db = getReportsMetaDb();
  const report: ReportMeta = {
    id: uuidv4(),
    ...meta,
  };
  await db.push(`${REPORTS_PATH}/${report.id}`, report, true);
  return report;
}

export async function deleteReport(id: string): Promise<void> {
  const db = getReportsMetaDb();
  await db.delete(`${REPORTS_PATH}/${id}`);
}
