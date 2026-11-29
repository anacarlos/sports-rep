export type CsvColumn<T> = { header: string; value: (row: T) => string | number };

function escapeCell(value: string | number): string {
  let s = String(value ?? "");
  // Stop spreadsheet apps from running user text as a formula (CSV injection).
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (/[",\r\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
  return s;
}

export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const lines = [columns.map((c) => escapeCell(c.header)).join(",")];
  for (const row of rows) lines.push(columns.map((c) => escapeCell(c.value(row))).join(","));
  // Leading BOM so Excel opens accented characters correctly.
  return "﻿" + lines.join("\r\n") + "\r\n";
}
