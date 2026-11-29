"use client";

import { useRef, useState, type ClipboardEvent, type CSSProperties } from "react";
import { parseTable } from "./table-text";

const spacing = [
  { key: "radius", label: "Border radius", max: 32 },
  { key: "margin", label: "Table margin", max: 48 },
  { key: "padding", label: "Cell padding", max: 32 },
] as const;

export default function Home() {
  const [text, setText] = useState("");
  const [border, setBorder] = useState("#d8d8df");
  const [headerColor, setHeaderColor] = useState("#f0eff5");
  const [sizes, setSizes] = useState({ radius: 8, margin: 0, padding: 12 });
  const [headerRow, setHeaderRow] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const tableStage = useRef<HTMLDivElement>(null);
  const rows = parseTable(text);
  const columns = rows.reduce((count, row) => Math.max(count, row.length), 0);

  async function downloadPng() {
    const stage = tableStage.current;
    if (!stage || exporting) return;

    setExporting(true);
    setExportError("");

    try {
      const { default: html2canvas } = await import("html2canvas");
      const canvas = await html2canvas(stage, { scale: 2, logging: false });
      const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!png) throw new Error("PNG encoding failed");

      const url = URL.createObjectURL(png);
      const link = document.createElement("a");
      link.href = url;
      link.download = "table.png";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch {
      setExportError("Couldn’t download the PNG. Try again.");
    } finally {
      setExporting(false);
    }
  }

  function pasteTable(event: ClipboardEvent<HTMLTextAreaElement>) {
    const html = event.clipboardData.getData("text/html");
    if (!html) return;

    const table = new DOMParser().parseFromString(html, "text/html").querySelector("table");
    if (!table?.rows.length) return;

    const pasted = Array.from(table.rows, (row) =>
      Array.from(row.cells, (cell) => (cell.textContent ?? "").replace(/\s+/g, " ").trim()).join("\t"),
    ).join("\n");

    event.preventDefault();
    const { selectionStart, selectionEnd } = event.currentTarget;
    setText(text.slice(0, selectionStart) + pasted + text.slice(selectionEnd));
  }

  function renderRow(row: string[], index: number, heading = false) {
    const Cell = heading ? "th" : "td";
    return (
      <tr key={index}>
        {Array.from({ length: columns }, (_, column) => (
          <Cell key={column} scope={heading ? "col" : undefined}>{row[column] ?? ""}</Cell>
        ))}
      </tr>
    );
  }

  return (
    <main className="workspace">
      <header className="masthead">
        <span className="table-mark" aria-hidden="true"><i /><i /><i /><i /></span>
        <h1>Tablemaker</h1>
      </header>

      <div className="editor">
        <section className="panel source">
          <label className="section-title" htmlFor="source">Table text</label>
          <p id="paste-help">Paste a table, or put each row on its own line with tabs or pipes between columns.</p>
          <textarea
            id="source"
            aria-describedby="paste-help"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onPaste={pasteTable}
            placeholder={"Feature | What it does\nCustom CRM | Organizes enquiries"}
            spellCheck={false}
          />
        </section>

        <section className="panel settings" aria-labelledby="style-title">
          <h2 id="style-title" className="section-title">Style</h2>
          <label>Border color <input type="color" value={border} onChange={(event) => setBorder(event.target.value)} /></label>
          <label>Header color <input type="color" value={headerColor} disabled={!headerRow} onChange={(event) => setHeaderColor(event.target.value)} /></label>
          {spacing.map(({ key, label, max }) => (
            <label key={key}>
              {label}
              <span className="range">
                <input type="range" min={0} max={max} value={sizes[key]} onChange={(event) => setSizes({ ...sizes, [key]: event.target.valueAsNumber })} />
                <span>{sizes[key]} px</span>
              </span>
            </label>
          ))}
          <label>First row is a header <input type="checkbox" checked={headerRow} onChange={(event) => setHeaderRow(event.target.checked)} /></label>
        </section>
      </div>

      <section className="panel preview" aria-labelledby="preview-title">
        <div className="preview-heading">
          <h2 id="preview-title" className="section-title">Preview</h2>
          <button className="download" type="button" disabled={!rows.length || exporting} onClick={downloadPng}>
            {exporting ? "Preparing PNG…" : "Download PNG"}
          </button>
        </div>
        {exportError && <p className="export-error" role="alert">{exportError}</p>}
        {rows.length ? (
          <div className="preview-scroll">
            <div className="table-stage" ref={tableStage} style={{ padding: sizes.margin }}>
              <div
                className="table-frame"
                style={{
                  "--table-border": border,
                  "--table-header": headerColor,
                  "--cell-padding": `${sizes.padding}px`,
                  borderRadius: sizes.radius,
                } as CSSProperties}
              >
                <table aria-label="Table preview">
                  {headerRow && <thead>{renderRow(rows[0], 0, true)}</thead>}
                  <tbody>{(headerRow ? rows.slice(1) : rows).map((row, index) => renderRow(row, index))}</tbody>
                </table>
              </div>
            </div>
          </div>
        ) : <p className="empty">Your table will appear here.</p>}
      </section>
    </main>
  );
}
