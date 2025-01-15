import { Row, Worksheet } from "exceljs";

export function styleHeader(row: Row, opts?: { color?: string; fgColor?: string, bold?: boolean }) {
  row.eachCell((cell) => {
    cell.font = { bold: opts?.bold ?? true, color: { argb: opts?.color ?? "FFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: opts?.fgColor ?? "008000" },
    };
  });
}

export function setColumnWidth(sheet: Worksheet, additionalWidth?: number) {
  sheet.columns.forEach((column) => {
    const lengths = column?.values?.map((v) => v?.toString()?.length ?? 0) ?? [];
    const maxLength = Math.max(...lengths.filter((v) => typeof v === "number"));
    column.width = maxLength + (additionalWidth ?? 5);
  });
}
