
import { HistoryItem } from "../types";

export const exportToExcel = (title: string, items: HistoryItem[]) => {
  // Headers for the CSV
  const headers = ["序号", "单词/短语", "音标", "词性", "释义", "查询日期"];
  
  // Map items to rows
  const rows = items.map((item, index) => [
    index + 1,
    item.entry.input,
    item.entry.phonetic || "-",
    item.entry.partOfSpeech || "-",
    item.entry.definition,
    new Date(item.timestamp).toLocaleDateString()
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(","),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
  ].join("\n");

  // Add UTF-8 BOM so Excel opens it with correct Chinese encoding
  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
  
  // Create download link
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  const fileName = `单词记录_${title === "default" ? "未命名" : title}_${new Date().toISOString().split('T')[0]}.csv`;
  
  link.setAttribute("href", url);
  link.setAttribute("download", fileName);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
