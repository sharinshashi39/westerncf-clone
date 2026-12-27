"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AdminIcon from "../AdminIcon";
import Modal from "../ui/Modal";
import {
  deleteStudyCountry,
  duplicateStudyCountry,
  getMedia,
  getStudyCountry,
  getStudyCountries,
  postStudyCountry,
  publishStudyCountry,
  putStudyCountry,
  uploadFile,
} from "../../lib/auth";

const NEW_SECTION_TYPES = [
  { key: "hero", label: "Hero" },
  { key: "text-image", label: "Text + Image" },
  { key: "cards", label: "Cards" },
  { key: "statistics", label: "Statistics" },
  { key: "table", label: "Table" },
  { key: "gallery", label: "Gallery" },
  { key: "video", label: "Video" },
  { key: "faq", label: "FAQ" },
  { key: "form", label: "Form" },
  { key: "cta", label: "Call to Action" },
];

const TYPE_LABELS = Object.fromEntries(NEW_SECTION_TYPES.map((t) => [t.key, t.label]));

const MODULE_TAG =
  typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : "static";
let sectionSeq = 0;
let fieldSeq = 0;

const esc = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const escAttr = esc;

function slugify(name) {
  return (
    String(name || "")
      .toLowerCase()
      .replace(/^study in\s*/i, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "country"
  );
}

function humanName(slug) {
  return String(slug || "")
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function cleanSectionLabel(section, index) {
  const raw = String(section?.label || "").trim();
  const stripped = raw
    .replace(/^\d+\s*[–-]\s*/, "")
    .replace(/\bsection-sm\b/gi, "")
    .replace(/\bsection\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  const label = stripped || `Section ${index + 1}`;
  return label.length > 70 ? `${label.slice(0, 67)}...` : label;
}

function sectionFriendlyName(section, index) {
  return cleanSectionLabel(section, index);
}

function valueOf(section, fieldId) {
  if (!section) return "";
  const values = section.values || {};
  if (Object.prototype.hasOwnProperty.call(values, fieldId)) return values[fieldId] ?? "";
  const field = (section.fields || []).find((f) => f.id === fieldId);
  return field ? field.value ?? "" : "";
}

function isTableSection(section) {
  const fields = section?.fields || [];
  return fields.some((f) => (f.tag || "").toLowerCase() === "th") && fields.some((f) => (f.tag || "").toLowerCase() === "td");
}

function isFaqSection(section) {
  const fields = section?.fields || [];
  return (
    fields.some((f) => (f.tag || "").toLowerCase() === "summary") ||
    /faq/i.test(section?.label || "")
  );
}

function normalizeFaqRows(raw) {
  return (raw || []).map((row, index) => ({
    key: row?.key || `faq-${index}`,
    question: row?.question ?? "",
    answer: row?.answer ?? "",
  }));
}

function faqRowsFromSection(section) {
  const values = section?.values || {};
  if (Array.isArray(values._faqRows)) return normalizeFaqRows(values._faqRows);
  const fields = section?.fields || [];
  const summaries = fields.filter((f) => (f.tag || "").toLowerCase() === "summary");
  const answers = fields.filter(
    (f) => (f.tag || "").toLowerCase() === "div" && /answer/i.test(f.label || "")
  );
  return summaries.map((summary, index) => {
    const answer = answers[index];
    return {
      key: answer ? `${summary.id}::${answer.id}` : summary.id,
      questionId: summary.id,
      answerId: answer ? answer.id : null,
      question: valueOf(section, summary.id),
      answer: answer ? valueOf(section, answer.id) : "",
    };
  });
}

function faqSectionHtml(section, rows) {
  const fields = section?.fields || [];
  const heading = fields.find((f) =>
    ["h1", "h2", "h3", "h4", "h5", "h6"].includes((f.tag || "").toLowerCase())
  );
  const headingTag = heading ? heading.tag.toLowerCase() : "h2";
  const headingText = heading ? valueOf(section, heading.id) : "FAQS";
  const links = [];
  fields.forEach((field, index) => {
    if ((field.tag || "").toLowerCase() !== "a" || field.attr !== "href") return;
    const textField = fields.slice(index + 1).find(
      (candidate) => (candidate.tag || "").toLowerCase() === "a" && !candidate.attr
    );
    links.push({
      href: valueOf(section, field.id),
      text: textField ? valueOf(section, textField.id) : "Learn more",
    });
  });
  let html = `<section class="au-faq"><${headingTag}>${esc(headingText)}</${headingTag}>`;
  rows.forEach((row) => {
    html += `<details class="faq-item"><summary>${esc(row.question)}</summary><div class="answer">${esc(row.answer)}</div></details>`;
  });
  links.forEach((link) => {
    html += `<div style="margin-top:20px"><a class="btn btn-primary" href="${escAttr(link.href)}">${esc(link.text)}</a></div>`;
  });
  html += "</section>";
  return html;
}

function tableGridFromSection(section) {
  const values = section?.values || {};
  if (values._tableGrid) {
    return {
      headers: [...(values._tableGrid.headers || [])],
      rows: (values._tableGrid.rows || []).map((row) => [...row]),
    };
  }
  const fields = section?.fields || [];
  const headers = fields
    .filter((f) => (f.tag || "").toLowerCase() === "th")
    .map((f) => valueOf(section, f.id));
  const body = fields
    .filter((f) => (f.tag || "").toLowerCase() === "td")
    .map((f) => valueOf(section, f.id));
  if (!headers.length || !body.length) return null;
  const cols = Math.max(1, headers.length);
  const cells = [];
  body.forEach((cell) => {
    const last = cells[cells.length - 1];
    if (cells.length && cols > 1 && cell.trim().startsWith("(") && !last.trim().startsWith("(")) {
      cells[cells.length - 1] = `${last}\n${cell}`;
    } else {
      cells.push(cell);
    }
  });
  const rows = [];
  for (let i = 0; i < cells.length; i += cols) rows.push(cells.slice(i, i + cols));
  return { headers: headers.slice(0, cols), rows };
}

function tableHtml(grid) {
  if (!grid) return "";
  const headerRow = (grid.headers || [])
    .map((header) => `<th>${esc(header)}</th>`)
    .join("");
  const bodyRows = (grid.rows || [])
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`
    )
    .join("");
  return `<table class="au-table" style="margin-top:30px;width:100%;border-collapse:collapse;border:1px solid #DDD"><thead><tr>${headerRow}</tr></thead><tbody>${bodyRows}</tbody></table>`;
}

function rebuildCustomHtml(section) {
  const fields = section?.fields || [];
  const values = section?.values || {};
  if (isFaqSection(section)) {
    return faqSectionHtml(section, normalizeFaqRows(values._faqRows || faqRowsFromSection(section)));
  }
  if (values._tableGrid) {
    const heading = fields.find((f) =>
      ["h1", "h2", "h3", "h4", "h5", "h6"].includes((f.tag || "").toLowerCase())
    );
    const headingText = heading ? valueOf(section, heading.id) : "Section";
    return `<section><${heading ? heading.tag.toLowerCase() : "h2"}>${esc(headingText)}</${heading ? heading.tag.toLowerCase() : "h2"}>${tableHtml(values._tableGrid)}</section>`;
  }
  const used = new Set();
  const parts = [];
  for (let i = 0; i < fields.length; i += 1) {
    const field = fields[i];
    if (used.has(field.id)) continue;
    const tag = (field.tag || "p").toLowerCase();
    const value = valueOf(section, field.id);
    if (tag === "img" && field.attr === "src") {
      used.add(field.id);
      const altIndex = fields.findIndex(
        (candidate, index) =>
          index > i &&
          !used.has(candidate.id) &&
          (candidate.tag || "").toLowerCase() === "img" &&
          candidate.attr === "alt"
      );
      const alt = altIndex >= 0 ? valueOf(section, fields[altIndex].id) : "";
      if (altIndex >= 0) used.add(fields[altIndex].id);
      parts.push(`<img src="${escAttr(value)}" alt="${escAttr(alt)}">`);
      continue;
    }
    if (tag === "a" && field.attr === "href") {
      used.add(field.id);
      const textIndex = fields.findIndex(
        (candidate, index) =>
          index > i &&
          !used.has(candidate.id) &&
          (candidate.tag || "").toLowerCase() === "a" &&
          !candidate.attr
      );
      const text = textIndex >= 0 ? valueOf(section, fields[textIndex].id) : "Learn more";
      if (textIndex >= 0) used.add(fields[textIndex].id);
      parts.push(`<a href="${escAttr(value)}">${esc(text)}</a>`);
      continue;
    }
    if (tag === "input") {
      used.add(field.id);
      if (field.attr === "placeholder") parts.push(`<input placeholder="${escAttr(value)}">`);
      else if (field.attr === "value") parts.push(`<input value="${escAttr(value)}">`);
      else parts.push('<input type="text">');
      continue;
    }
    if (tag === "iframe") {
      used.add(field.id);
      parts.push(`<iframe src="${escAttr(value)}" title="Embedded content"></iframe>`);
      continue;
    }
    if (tag === "textarea") {
      used.add(field.id);
      parts.push(`<textarea>${esc(value)}</textarea>`);
      continue;
    }
    if (tag === "img") {
      used.add(field.id);
      parts.push(`<img src="${escAttr(value)}" alt="">`);
      continue;
    }
    used.add(field.id);
    if (
      ["h1", "h2", "h3", "h4", "h5", "h6", "p", "li", "span", "strong", "small", "label", "button", "div"].includes(tag)
    ) {
      parts.push(`<${tag}>${esc(value)}</${tag}>`);
    } else {
      parts.push(`<p>${esc(value)}</p>`);
    }
  }
  return `<section>${parts.join("")}</section>`;
}

function fieldLabel(section, field, cardIndex) {
  const tag = (field.tag || "").toLowerCase();
  const attr = (field.attr || "").toLowerCase();
  let base = "Text";
  if (tag === "img") base = attr === "alt" ? "Image alt text" : "Image URL";
  else if (tag === "a") base = attr === "href" ? "Link URL" : attr === "title" ? "Link title" : "Link text";
  else if (tag === "input") base = attr === "placeholder" ? "Placeholder text" : attr === "value" ? "Input value" : "Input";
  else if (tag === "textarea") base = "Textarea content";
  else if (tag === "iframe" || tag === "source") base = "Embed URL";
  else if (tag === "summary") base = "Question";
  else if (tag === "div" && /answer/i.test(field.label || "")) base = "Answer";
  else if (["h1", "h2", "h3", "h4", "h5", "h6"].includes(tag)) base = "Heading";
  else if (tag === "p") base = "Paragraph";
  else if (tag === "li") base = "List item";
  else if (tag === "span") base = "Text";
  else if (tag === "strong") base = "Highlighted text";
  else if (tag === "small") base = "Small text";
  else if (tag === "button") base = "Button text";
  else if (tag === "label") base = "Label";
  const raw = String(valueOf(section, field.id) || "").trim().replace(/\s+/g, " ");
  const snippet = raw.slice(0, 48);
  const withSnippet = snippet ? `${base} — “${snippet}”` : base;
  if (cardIndex > 0 && ["h1", "h2", "h3", "h4", "h5", "h6", "img", "a"].includes(tag)) {
    return `Card ${cardIndex} · ${withSnippet}`;
  }
  return withSnippet;
}

function fieldHelper(section, field) {
  const tag = (field.tag || "").toLowerCase();
  const attr = (field.attr || "").toLowerCase();
  if (tag === "img" && attr === "src")
    return "Image URL or choose from the media library. Recommended 1200×630 px, under 1 MB.";
  if (tag === "img" && attr === "alt")
    return "Describes the image for screen readers and search engines.";
  if (tag === "a" && attr === "href")
    return "Link URL. Use a full path (https://…), a root path (/…), or a relative file (apply-now.html).";
  if (tag === "summary") return "The question shown in the FAQ.";
  if (tag === "div" && /answer/i.test(field.label || "")) return "The answer shown when the question is opened.";
  if (tag === "h1") return "This is the big title at the top of the page.";
  if (tag === "h2") return "This is a section heading.";
  if (tag === "p") return "This is the body text.";
  if (tag === "li") return "One item in the list.";
  if (tag === "a") return "The link or button label.";
  if (tag === "input") return "Form field placeholder or value.";
  return "Edit this text on the live page.";
}

function groupFieldsByCard(fields) {
  const groups = [];
  let cardIndex = 0;
  (fields || []).forEach((field) => {
    const tag = (field.tag || "").toLowerCase();
    if (tag === "h4") {
      cardIndex += 1;
      groups.push({ type: "card", cardIndex, fields: [] });
    }
    if (groups.length > 0) groups[groups.length - 1].fields.push(field);
    else groups.push({ type: "loose", cardIndex: 0, fields: [field] });
  });
  return groups;
}

function TableEditor({ grid, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => ({
    headers: [...(grid?.headers || [])],
    rows: (grid?.rows || []).map((row) => [...row]),
  }));

  const updateCell = (rowIndex, columnIndex, value) => {
    setDraft((prev) => {
      const next = { headers: [...prev.headers], rows: prev.rows.map((row) => [...row]) };
      if (rowIndex === -1) {
        if (columnIndex < 0 || columnIndex >= next.headers.length) return prev;
        next.headers[columnIndex] = value;
      } else {
        const row = next.rows[rowIndex];
        if (!row || columnIndex < 0 || columnIndex >= row.length) return prev;
        row[columnIndex] = value;
      }
      return next;
    });
  };

  const addRow = () =>
    setDraft((prev) => ({
      headers: [...prev.headers],
      rows: [...prev.rows, prev.headers.map(() => "")],
    }));

  const addColumn = () =>
    setDraft((prev) => ({
      headers: [...prev.headers, "Column"],
      rows: prev.rows.map((row) => [...row, ""]),
    }));

  const removeRow = (rowIndex) =>
    setDraft((prev) => ({ headers: [...prev.headers], rows: prev.rows.filter((_, index) => index !== rowIndex) }));

  const removeColumn = (columnIndex) =>
    setDraft((prev) => ({
      headers: prev.headers.filter((_, index) => index !== columnIndex),
      rows: prev.rows.map((row) => row.filter((_, index) => index !== columnIndex)),
    }));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0, color: "var(--text-primary)" }}>Table</h3>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: "5px 10px" }} onClick={addRow}>
            + Row
          </button>
          <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: "5px 10px" }} onClick={addColumn}>
            + Column
          </button>
        </div>
      </div>
      <div style={{ overflow: "auto", border: "1px solid var(--border)", borderRadius: 6, maxHeight: 420 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 420 }}>
          <thead>
            <tr>
              {draft.headers.map((header, columnIndex) => (
                <th key={`h-${columnIndex}`} style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)", background: "#F4F5F7" }}>
                  <input
                    value={header}
                    aria-label={`Column ${columnIndex + 1} header`}
                    onChange={(event) => updateCell(-1, columnIndex, event.target.value)}
                    className="page-editor-input"
                    style={{ fontSize: 12, padding: "6px 8px" }}
                  />
                  <button
                    type="button"
                    onClick={() => removeColumn(columnIndex)}
                    style={{ marginTop: 4, fontSize: 11, color: "#B91C1C", background: "none", border: 0, cursor: "pointer", padding: 0 }}
                  >
                    Remove column
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {draft.rows.map((row, rowIndex) => (
              <tr key={`r-${rowIndex}`} style={{ borderBottom: "1px solid var(--border)" }}>
                {row.map((cell, columnIndex) => (
                  <td key={`c-${rowIndex}-${columnIndex}`} style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>
                    <input
                      value={cell}
                      aria-label={`Row ${rowIndex + 1}, column ${columnIndex + 1}`}
                      onChange={(event) => updateCell(rowIndex, columnIndex, event.target.value)}
                      className="page-editor-input"
                      style={{ fontSize: 12, padding: "6px 8px" }}
                    />
                  </td>
                ))}
                <td style={{ padding: 8 }}>
                  <button
                    type="button"
                    onClick={() => removeRow(rowIndex)}
                    style={{ fontSize: 11, color: "#B91C1C", background: "none", border: 0, cursor: "pointer", padding: 0 }}
                  >
                    Remove row
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onSave({ headers: draft.headers, rows: draft.rows.map((row) => [...row]) })}
        >
          Save table
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function ImagePickerModal({ open, initialUrl, media, loading, onClose, onSelect }) {
  const [url, setUrl] = useState(initialUrl || "");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const res = await uploadFile(file);
      if (!res.ok) throw new Error(res.data?.error || "Upload failed");
      const uploadedUrl = res.data.url;
      setUrl(uploadedUrl);
    } catch (err) {
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Choose an image"
      message="Select an existing image or upload a new one. Recommended width is at least 1200 px."
      confirmLabel="Use image"
      cancelLabel="Cancel"
      onConfirm={() => onSelect(url)}
      onCancel={onClose}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>Image URL</label>
        <div style={{ display: "flex", gap: 8 }}>
          <input className="page-editor-input" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="/uploads/image.jpg or https://…" />
          <button type="button" className="btn btn-secondary" onClick={() => onSelect(url)}>
            Use
          </button>
        </div>
        <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>Upload a new image</label>
        <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} className="page-editor-input" />
        {uploading && <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Uploading…</span>}
        {error && <div style={{ fontSize: 12, color: "#B91C1C" }}>{error}</div>}
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)", marginBottom: 8 }}>Media library</div>
          {loading ? (
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Loading images…</span>
          ) : media.length === 0 ? (
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>No images yet. Upload one above.</span>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))", gap: 8, maxHeight: 240, overflow: "auto" }}>
              {media.map((item) => (
                <button
                  key={item.url}
                  type="button"
                  title={item.url}
                  onClick={() => {
                    setUrl(item.url);
                    onSelect(item.url);
                  }}
                  style={{ padding: 0, border: `2px solid ${url === item.url ? "#E82030" : "var(--border)"}`, borderRadius: 6, overflow: "hidden", background: "#fff", cursor: "pointer" }}
                >
                  <div style={{ width: "100%", height: 72, backgroundImage: `url("${item.url}")`, backgroundSize: "cover", backgroundPosition: "center", display: "block" }} />
                </button>
              ))}
            </div>
          )}
        </div>
        {url && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 96, height: 64, backgroundImage: `url("${url}")`, backgroundSize: "cover", backgroundPosition: "center", border: "1px solid var(--border)", borderRadius: 6 }} />
            <span style={{ fontSize: 12, color: "var(--text-muted)", wordBreak: "break-all" }}>{url}</span>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default function StudyAbroadEditor() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedCountry = searchParams.get("country");
  const slug = requestedCountry || "countries";
  const [country, setCountry] = useState(null);
  const [countries, setCountries] = useState([]);
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(null);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [device, setDevice] = useState("desktop");
  const [unsaved, setUnsaved] = useState(false);
  const [draftOnly, setDraftOnly] = useState(false);
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [duplicateOpen, setDuplicateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [addCountryOpen, setAddCountryOpen] = useState(false);
  const [duplicateName, setDuplicateName] = useState("");
  const [newCountryName, setNewCountryName] = useState("");
  const [formError, setFormError] = useState("");
  const [tableEdit, setTableEdit] = useState(null);
  const [imageModal, setImageModal] = useState(null);
  const [media, setMedia] = useState([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [advancedDraft, setAdvancedDraft] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        setSaveError(null);
        setSaveSuccess(null);
        setPreviewUrl(null);
        setPreviewOpen(false);
        setUnsaved(false);
        setDraftOnly(false);
        setTableEdit(null);
        setImageModal(null);
        const [countryRes, listRes] = await Promise.all([getStudyCountry(slug), getStudyCountries()]);
        if (!mounted) return;
        if (countryRes.ok) {
          setCountry(countryRes.data);
          setSelectedSectionId(countryRes.data.sections?.[0]?.id || null);
        } else {
          setSaveError(countryRes.data?.error || "Failed to load this page.");
        }
        if (listRes.ok) setCountries(listRes.data || []);
      } catch (err) {
        if (mounted) setSaveError(err.message || "Failed to load this page.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [slug]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("study-abroad-active", { detail: { slug } }));
  }, [slug]);

  useEffect(() => {
    const handler = (event) => {
      if (unsaved) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [unsaved]);

  useEffect(() => {
    const refresh = async () => {
      try {
        const res = await getStudyCountries();
        if (res.ok) setCountries(res.data || []);
      } catch {
        setCountries([]);
      }
    };
    window.addEventListener("study-countries-changed", refresh);
    return () => window.removeEventListener("study-countries-changed", refresh);
  }, []);

  const selectedSection =
    country?.sections?.find((section) => section.id === selectedSectionId) || country?.sections?.[0] || null;

  const updateSection = (sectionId, updater) => {
    setCountry((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        sections: prev.sections.map((section) => {
          if (section.id !== sectionId) return section;
          const next = updater(section);
          if (next.customAuto && !next.customHtmlManual) {
            return { ...next, customHtml: rebuildCustomHtml(next) };
          }
          return next;
        }),
      };
    });
    setUnsaved(true);
    setSaveSuccess(null);
  };

  const updateFieldValue = (sectionId, fieldId, value) => {
    updateSection(sectionId, (section) => ({
      ...section,
      values: { ...(section.values || {}), [fieldId]: value },
    }));
  };

  const handleSaveDraft = async () => {
    if (!country) return;
    setSaving(true);
    setSaveError(null);
    try {
      const res = await putStudyCountry(slug, { sections: country.sections });
      if (!res.ok) {
        setSaveError(res.data?.error || "Save failed.");
        return;
      }
      setUnsaved(false);
      setDraftOnly(true);
      setSaveSuccess("Draft saved.");
      setTimeout(() => setSaveSuccess(null), 3000);
      window.dispatchEvent(new CustomEvent("study-countries-changed"));
    } catch (err) {
      setSaveError(err.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePublish = async () => {
    if (!country) return;
    setSaving(true);
    setSaveError(null);
    try {
      const res = await putStudyCountry(slug, { sections: country.sections });
      if (!res.ok) {
        setSaveError(res.data?.error || "Publish failed.");
        return;
      }
      const published = await publishStudyCountry(slug);
      if (!published.ok) {
        setSaveError(published.data?.error || "Publish failed.");
        return;
      }
      setCountry((prev) => (prev ? { ...prev, publishedAt: new Date().toISOString() } : prev));
      setUnsaved(false);
      setDraftOnly(false);
      setSaveSuccess(`${country.label || "Page"} published to the website.`);
      setPreviewUrl(null);
      setPreviewOpen(false);
      setTimeout(() => setSaveSuccess(null), 4000);
      window.dispatchEvent(new CustomEvent("study-countries-changed"));
    } catch (err) {
      setSaveError(err.message || "Publish failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePreview = async () => {
    if (!country) return;
    if (previewOpen) {
      setPreviewOpen(false);
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch(`/api/preview/${encodeURIComponent(slug)}`, { credentials: "include" });
      if (!res.ok) throw new Error("Preview unavailable.");
      const html = await res.text();
      setPreviewUrl(URL.createObjectURL(new Blob([html], { type: "text/html" })));
      setPreviewOpen(true);
    } catch (err) {
      setSaveError(err.message || "Preview unavailable.");
    } finally {
      setSaving(false);
    }
  };

  const handleViewLive = () => {
    const page = slug === "countries" ? "countries" : slug;
    window.open(`/${page}.html`, "_blank", "noopener");
  };

  const confirmLeave = (message) => {
    if (!unsaved) return true;
    return window.confirm(message || "You have unsaved changes. Leave this page?");
  };

  const changeCountry = (nextSlug) => {
    if (nextSlug === slug) return;
    if (!confirmLeave("You have unsaved changes. Switch page and lose them?")) return;
    const query = nextSlug === "countries" ? "" : `?country=${encodeURIComponent(nextSlug)}`;
    router.push(`/admin/pages/study-abroad${query}`);
  };

  const handleCreateCountry = async () => {
    if (!newCountryName.trim()) {
      setFormError("Enter a country name.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const res = await postStudyCountry({ name: newCountryName.trim() });
      if (!res.ok) {
        setFormError(res.data?.error || "Could not create the country.");
        return;
      }
      setAddCountryOpen(false);
      setNewCountryName("");
      window.dispatchEvent(new CustomEvent("study-countries-changed"));
      router.push(`/admin/pages/study-abroad?country=${encodeURIComponent(res.data.slug)}`);
    } catch (err) {
      setFormError(err.message || "Could not create the country.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDuplicate = async () => {
    if (!country) return;
    if (!duplicateName.trim()) {
      setFormError("Enter a name for the copy.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const res = await duplicateStudyCountry(slug, { name: duplicateName.trim() });
      if (!res.ok) {
        setFormError(res.data?.error || "Could not duplicate the page.");
        return;
      }
      setDuplicateOpen(false);
      setDuplicateName("");
      window.dispatchEvent(new CustomEvent("study-countries-changed"));
      router.push(`/admin/pages/study-abroad?country=${encodeURIComponent(res.data.slug)}`);
    } catch (err) {
      setFormError(err.message || "Could not duplicate the page.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!country) return;
    setSaving(true);
    setFormError("");
    try {
      const res = await deleteStudyCountry(slug);
      if (!res.ok) {
        setFormError(res.data?.error || "Could not delete the page.");
        return;
      }
      setDeleteOpen(false);
      window.dispatchEvent(new CustomEvent("study-countries-changed"));
      router.push("/admin/pages/study-abroad");
    } catch (err) {
      setFormError(err.message || "Could not delete the page.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddSection = (type) => {
    if (!country) return;
    const id = `sec-custom-${MODULE_TAG}-${++sectionSeq}`;
    const fields = [];
    const add = (tag, attr, label, value) => {
      fields.push({
        id: `nf-${MODULE_TAG}-${++fieldSeq}`,
        kind: "text",
        tag,
        attr: attr || "",
        label,
        value: value ?? "",
        start: 0,
        end: 0,
      });
    };
    const values = {};
    let customHtml = "";
    if (type === "table") {
      add("h2", "", "Heading", "New table");
      add("th", "", "Column 1 header", "Column 1");
      add("th", "", "Column 2 header", "Column 2");
      add("td", "", "Row 1 cell 1", "Row 1");
      add("td", "", "Row 1 cell 2", "Row 2");
      values._tableGrid = {
        sectionId: id,
        headers: ["Column 1", "Column 2"],
        rows: [
          ["Row 1", "Row 2"],
          ["", ""],
        ],
      };
      customHtml = rebuildCustomHtml({ ...country.sections[0], fields, values });
    } else if (type === "faq") {
      add("h2", "", "Heading", "FAQs");
      add("summary", "", "Question 1", "What is this service?");
      add("div", "", "Answer 1", "Answer text goes here.");
      add("summary", "", "Question 2", "How do I start?");
      add("div", "", "Answer 2", "Contact us for details.");
      values._faqRows = [
        { key: "new-faq-1", question: "What is this service?", answer: "Answer text goes here." },
        { key: "new-faq-2", question: "How do I start?", answer: "Contact us for details." },
      ];
      customHtml = rebuildCustomHtml({ ...country.sections[0], fields, values });
    } else if (type === "gallery") {
      add("h2", "", "Heading", "Gallery");
      for (let i = 1; i <= 4; i += 1) {
        add("img", "src", `Image ${i} URL`, "");
        add("img", "alt", `Image ${i} alt text`, "");
      }
      customHtml = rebuildCustomHtml({ ...country.sections[0], fields, values });
    } else if (type === "video") {
      add("h2", "", "Heading", "Video");
      add("iframe", "src", "Embed URL", "https://www.youtube.com/embed/VIDEO_ID");
      customHtml = rebuildCustomHtml({ ...country.sections[0], fields, values });
    } else if (type === "form") {
      add("h2", "", "Heading", "Contact us");
      add("input", "placeholder", "Full name placeholder", "Full Name");
      add("input", "placeholder", "Email placeholder", "Email");
      add("textarea", "", "Message", "Write your message...");
      add("button", "", "Button text", "Submit");
      customHtml = rebuildCustomHtml({ ...country.sections[0], fields, values });
    } else if (type === "cta") {
      add("h2", "", "Heading", "Ready to study abroad?");
      add("p", "", "Paragraph", "Talk to our advisors for a free consultation.");
      add("a", "href", "Link URL", "request-for-guidance.html");
      add("a", "", "Link text", "Book Free Counseling");
      customHtml = rebuildCustomHtml({ ...country.sections[0], fields, values });
    } else if (type === "cards") {
      add("h2", "", "Heading", "What we offer");
      for (let i = 1; i <= 3; i += 1) {
        add("h4", "", `Card ${i} title`, `Card ${i} title`);
        add("p", "", `Card ${i} text`, `Describe card ${i} here.`);
      }
      customHtml = rebuildCustomHtml({ ...country.sections[0], fields, values });
    } else if (type === "statistics") {
      add("h2", "", "Heading", "Why choose us");
      for (let i = 1; i <= 3; i += 1) {
        add("h3", "", `Statistic ${i} number`, "99%");
        add("p", "", `Statistic ${i} label`, `Statistic ${i} description`);
      }
      customHtml = rebuildCustomHtml({ ...country.sections[0], fields, values });
    } else if (type === "text-image") {
      add("h2", "", "Heading", "About this program");
      add("p", "", "Paragraph", "Describe this program in a few sentences.");
      add("img", "src", "Image URL", "");
      add("img", "alt", "Image alt text", "");
      customHtml = rebuildCustomHtml({ ...country.sections[0], fields, values });
    } else {
      add("h1", "", "Heading", "New section title");
      add("p", "", "Paragraph", "Describe this section for your visitors.");
      add("a", "href", "Link URL", "#");
      add("a", "", "Link text", "Learn more");
      customHtml = rebuildCustomHtml({ ...country.sections[0], fields, values });
    }
    const section = {
      id,
      label: TYPE_LABELS[type] || "Section",
      visible: true,
      order: country.sections.length,
      fields,
      values,
      customHtml,
      customAuto: true,
    };
    setCountry((prev) => (prev ? { ...prev, sections: [...prev.sections, section] } : prev));
    setSelectedSectionId(id);
    setUnsaved(true);
    setAddSectionOpen(false);
  };

  const handleAddTextField = () => {
    if (!selectedSection || selectedSection.fields.length > 0) return;
    const values = { ...(selectedSection.values || {}) };
    const field = {
      id: `nf-${MODULE_TAG}-${++fieldSeq}`,
      kind: "text",
      tag: "p",
      attr: "",
      label: "Paragraph",
      value: "New text",
      start: 0,
      end: 0,
    };
    updateSection(selectedSection.id, (section) => {
      const next = {
        ...section,
        fields: [...section.fields, field],
        values,
        customAuto: true,
      };
      return { ...next, customHtml: rebuildCustomHtml(next) };
    });
  };

  const handleAdvancedApply = () => {
    if (!selectedSection) return;
    updateSection(selectedSection.id, (section) => ({
      ...section,
      customHtml: advancedDraft,
      customAuto: false,
      customHtmlManual: true,
    }));
    setAdvancedOpen(false);
  };

  const handleAdvancedClear = () => {
    if (!selectedSection) return;
    updateSection(selectedSection.id, (section) => ({
      ...section,
      customHtml: "",
      customAuto: false,
      customHtmlManual: false,
    }));
    setAdvancedDraft("");
    setAdvancedOpen(false);
  };

  const commitFaq = (rows, fieldUpdates) => {
    if (!selectedSection) return;
    const updated = {
      ...selectedSection,
      values: { ...(selectedSection.values || {}), ...(fieldUpdates || {}), _faqRows: rows },
      customAuto: false,
    };
    updateSection(selectedSection.id, () => ({
      ...updated,
      customHtml: faqSectionHtml(updated, rows),
    }));
  };

  const updateFaqField = (fieldId, value) => {
    commitFaq(faqRowsFromSection(selectedSection), { [fieldId]: value });
  };

  const updateFaqRow = (key, which, value) => {
    const rows = faqRowsFromSection(selectedSection).map((row) =>
      row.key === key ? { ...row, [which]: value } : row
    );
    commitFaq(rows);
  };

  const addFaqRow = () => {
    commitFaq([
      ...faqRowsFromSection(selectedSection),
      { key: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, question: "", answer: "" },
    ]);
  };

  const removeFaqRow = (key) => {
    commitFaq(faqRowsFromSection(selectedSection).filter((row) => row.key !== key));
  };

  const openImagePicker = (sectionId, fieldId, url) => {
    setImageModal({ sectionId, fieldId, url: url || "" });
    setMediaLoading(true);
    getMedia().then((res) => {
      if (!res.ok) {
        setMedia([]);
        setMediaLoading(false);
        return;
      }
      const uploads = res.data?.uploads || [];
      const assets = (res.data?.assets || []).map((item) => ({
        ...item,
        url: item.url.startsWith("/") ? item.url : `/${item.url}`,
      }));
      setMedia([...uploads, ...assets]);
      setMediaLoading(false);
    });
  };

  const selectImage = (url) => {
    if (!imageModal) return;
    updateFieldValue(imageModal.sectionId, imageModal.fieldId, url);
    setImageModal(null);
  };

  const handleToggleVisible = (sectionId) => {
    updateSection(sectionId, (section) => ({ ...section, visible: !section.visible }));
  };

  const handleReorder = (sectionId, direction) => {
    updateSection(sectionId, (section) => {
      const sections = [...country.sections];
      const index = sections.findIndex((item) => item.id === sectionId);
      const target = index + (direction === "up" ? -1 : 1);
      if (index < 0 || target < 0 || target >= sections.length) return section;
      [sections[index], sections[target]] = [sections[target], sections[index]];
      return { ...section, order: target };
    });
  };

  const handleDuplicateClick = () => {
    setDuplicateName(`${country?.countryName || country?.label || "Country"} Copy`);
    setFormError("");
    setDuplicateOpen(true);
  };

  const displayName = country?.label || (slug === "countries" ? "See All Countries" : humanName(slug));
  const isBuiltin = Boolean(country?.builtin) || slug === "countries";
  const isPublished = Boolean(country?.publishedAt);
  const status = unsaved ? "Unsaved changes" : draftOnly ? "Draft" : isPublished ? "Published" : "Draft";
  const statusHint = unsaved
    ? "Unsaved changes"
    : draftOnly
      ? "Draft — not yet published"
      : isPublished
        ? "Published on website"
        : "Draft — not yet published";
  const statusTone = unsaved ? "amber" : draftOnly ? "blue" : isPublished ? "emerald" : "blue";
  const faqRows = selectedSection && isFaqSection(selectedSection) ? faqRowsFromSection(selectedSection) : [];
  const tableGrid = selectedSection && isTableSection(selectedSection) ? tableGridFromSection(selectedSection) : null;
  const groups = selectedSection ? groupFieldsByCard(selectedSection.fields || []) : [];
  const visibleGroups = groups.filter(
    (group) =>
      !(
        isTableSection(selectedSection) &&
        group.fields.every((field) => ["th", "td"].includes((field.tag || "").toLowerCase()))
      )
  );

  if (loading) {
    return (
      <div className="admin-card" style={{ padding: 40, textAlign: "center" }}>
        <p style={{ color: "var(--text-secondary)" }}>Loading Study Abroad…</p>
      </div>
    );
  }

  if (saveError && !country) {
    return (
      <div className="admin-card" style={{ padding: 40, textAlign: "center" }}>
        <p style={{ color: "#B91C1C" }}>{saveError}</p>
        <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => router.push("/admin/pages")}>
          Back to pages
        </button>
      </div>
    );
  }

  if (!country) return null;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 14 }}>
        <div>
          <div className="topbar-breadcrumb" style={{ fontSize: 12 }}>
            Pages › Study Abroad › <span>{displayName}</span>
          </div>
          <h1 style={{ fontSize: 22, margin: "4px 0 0", color: "var(--text-primary)" }}>{displayName}</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span className={`status-pill ${statusTone}`} style={{ fontSize: 11 }}>
            {status}
          </span>
          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
            {statusHint}
          </span>
          <button type="button" className="btn btn-secondary" onClick={handleViewLive} style={{ fontSize: 12, padding: "6px 12px" }}>
            <AdminIcon name="external" size={14} /> View live page
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleTogglePreview} disabled={saving} style={{ fontSize: 12, padding: "6px 12px" }}>
            <AdminIcon name="eye" size={14} /> {previewOpen ? "Hide preview" : "Show preview"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleSaveDraft} disabled={saving || !unsaved} style={{ fontSize: 12, padding: "6px 12px" }}>
            <AdminIcon name="file" size={14} /> Save as draft
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSavePublish} disabled={saving} style={{ fontSize: 12, padding: "6px 12px" }}>
            <AdminIcon name="layout" size={14} /> {saving ? "Saving…" : "Save & Publish"}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 16 }}>
        <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>Page</label>
        <select
          className="page-editor-input"
          style={{ maxWidth: 280 }}
          value={slug}
          onChange={(event) => changeCountry(event.target.value)}
        >
          <option value="countries">See All Countries</option>
          {countries.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.label || humanName(item.slug)}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => setAddCountryOpen(true)}>
          <AdminIcon name="plus" size={14} /> Add country
        </button>
        <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: "6px 12px" }} onClick={handleDuplicateClick}>
          <AdminIcon name="layout" size={14} /> Duplicate page
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ fontSize: 12, padding: "6px 12px", color: isBuiltin ? "var(--text-muted)" : "#B91C1C" }}
          onClick={() => {
            if (isBuiltin) {
              window.alert("This built-in page cannot be deleted.");
              return;
            }
            setFormError("");
            setDeleteOpen(true);
          }}
          disabled={isBuiltin}
          title={isBuiltin ? "Built-in page cannot be deleted" : "Delete this page"}
        >
          <AdminIcon name="trash" size={14} /> Delete page
        </button>
        {isBuiltin && <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Built-in page — delete is disabled</span>}
      </div>

      {saveError && (
        <div style={{ marginBottom: 12, padding: "10px 12px", borderRadius: 6, background: "#FEE2E2", color: "#B91C1C", fontSize: 13 }}>
          {saveError}
        </div>
      )}
      {saveSuccess && (
        <div style={{ marginBottom: 12, padding: "10px 12px", borderRadius: 6, background: "#DCFCE7", color: "#15803D", fontSize: 13, fontWeight: 600 }}>
          {saveSuccess}
        </div>
      )}

      <div className="page-editor-grid">
        <div className="admin-card page-editor-col" style={{ overflowY: "auto", padding: 16 }}>
          <div style={{ marginBottom: 12 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, margin: "0 0 4px", color: "var(--text-primary)" }}>Sections</h2>
            <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>In the same order as the website. Select a section to edit.</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {country.sections.map((section, index) => {
              const isSelected = selectedSection?.id === section.id;
              return (
                <div
                  key={section.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedSectionId(section.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedSectionId(section.id);
                    }
                  }}
                  className={`page-section-row ${isSelected ? "selected" : ""}`}
                  style={{ alignItems: "flex-start", cursor: "pointer" }}
                >
                  <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", minWidth: 18, paddingTop: 2 }}>{index + 1}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: section.visible ? "var(--text-primary)" : "#9AA1AD" }}>
                      {sectionFriendlyName(section, index)}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 3 }}>
                      {isTableSection(section) && (
                        <span style={{ fontSize: 10, fontWeight: 600, color: "var(--brand)", background: "var(--brand-soft)", borderRadius: 4, padding: "1px 5px" }}>
                          Table
                        </span>
                      )}
                      {isFaqSection(section) && (
                        <span style={{ fontSize: 10, fontWeight: 600, color: "#1D4ED8", background: "#DBEAFE", borderRadius: 4, padding: "1px 5px" }}>
                          FAQ
                        </span>
                      )}
                      {!section.visible && (
                        <span style={{ fontSize: 10, fontWeight: 600, color: "#4B5563", background: "#F3F4F6", borderRadius: 4, padding: "1px 5px" }}>
                          Hidden
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    title={section.visible ? "Hide on website" : "Show on website"}
                    onClick={(event) => {
                      event.stopPropagation();
                      handleToggleVisible(section.id);
                    }}
                    className="page-section-btn"
                  >
                    <AdminIcon name={section.visible ? "eye" : "eye-off"} size={14} />
                  </button>
                  <button
                    type="button"
                    title="Move up"
                    disabled={index === 0}
                    onClick={(event) => {
                      event.stopPropagation();
                      handleReorder(section.id, "up");
                    }}
                    className="page-section-btn"
                  >
                    <AdminIcon name="arrow-up" size={12} />
                  </button>
                  <button
                    type="button"
                    title="Move down"
                    disabled={index === country.sections.length - 1}
                    onClick={(event) => {
                      event.stopPropagation();
                      handleReorder(section.id, "down");
                    }}
                    className="page-section-btn"
                  >
                    <AdminIcon name="arrow-down" size={12} />
                  </button>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ width: "100%", textAlign: "left", marginTop: 10 }}
            onClick={() => {
              setFormError("");
              setAddSectionOpen(true);
            }}
          >
            <AdminIcon name="plus" size={14} /> + Add section
          </button>
        </div>

        <div className="admin-card page-editor-col" style={{ overflowY: "auto", padding: 20 }}>
          {selectedSection ? (
            <>
              <div style={{ marginBottom: 16 }}>
                <h2 style={{ fontSize: 17, fontWeight: 600, margin: "0 0 4px", color: "var(--text-primary)" }}>
                  Edit: {sectionFriendlyName(selectedSection, country.sections.findIndex((item) => item.id === selectedSection.id))}
                </h2>
                <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>
                  Change the content below, then save &amp; publish to update the website.
                </p>
              </div>

              {tableEdit && tableEdit.sectionId === selectedSection.id ? (
                <TableEditor
                  grid={tableEdit.grid}
                  onSave={(grid) => {
                    updateSection(selectedSection.id, (section) => ({
                      ...section,
                      values: {
                        ...(section.values || {}),
                        _tableGrid: { sectionId: selectedSection.id, headers: grid.headers, rows: grid.rows },
                      },
                    }));
                    setTableEdit(null);
                  }}
                  onCancel={() => setTableEdit(null)}
                />
              ) : isTableSection(selectedSection) ? (
                <div>
{tableGrid ? (
              <>
                {selectedSection.fields
                  .filter((field) => !["th", "td"].includes((field.tag || "").toLowerCase()))
                  .map((field) => (
                    <div key={field.id} style={{ marginBottom: 12 }}>
                      <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>
                        {fieldLabel(selectedSection, field, 0)}
                      </label>
                      <input
                        className="page-editor-input"
                        value={valueOf(selectedSection, field.id)}
                        onChange={(event) => updateFieldValue(selectedSection.id, field.id, event.target.value)}
                      />
                    </div>
                  ))}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
                        <div>
                          <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0, color: "var(--text-primary)" }}>Tuition / data table</h3>
                          <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "2px 0 0" }}>Edit headers and cells. Add or remove rows and columns.</p>
                        </div>
                        <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => setTableEdit({ sectionId: selectedSection.id, grid: tableGrid })}>
                          Edit table
                        </button>
                      </div>
                      <div style={{ overflow: "auto", border: "1px solid var(--border)", borderRadius: 6, maxHeight: 420 }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 420 }}>
                          <thead>
                            <tr>
                              {tableGrid.headers.map((header, columnIndex) => (
                                <th key={`th-${columnIndex}`} style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--border)", background: "#F4F5F7" }}>
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {tableGrid.rows.map((row, rowIndex) => (
                              <tr key={`tr-${rowIndex}`} style={{ borderBottom: "1px solid var(--border)" }}>
                                {row.map((cell, columnIndex) => (
                                  <td key={`td-${rowIndex}-${columnIndex}`} style={{ padding: 8, borderBottom: "1px solid var(--border)" }}>
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <p style={{ fontSize: 13, color: "var(--text-muted)" }}>This section has no table data to edit yet.</p>
                  )}
                </div>
              ) : isFaqSection(selectedSection) ? (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
                    <div>
                      <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0, color: "var(--text-primary)" }}>FAQs</h3>
                      <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "2px 0 0" }}>Add, edit or remove questions and answers.</p>
                    </div>
                    <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: "6px 12px" }} onClick={addFaqRow}>
                      <AdminIcon name="plus" size={14} /> Add FAQ
                    </button>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {faqRows.map((row, index) => (
                      <div key={row.key} className="page-editor-cardgroup">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)" }}>Question {index + 1}</span>
                          <button
                            type="button"
                            onClick={() => removeFaqRow(row.key)}
                            style={{ fontSize: 11, color: "#B91C1C", background: "none", border: 0, cursor: "pointer" }}
                          >
                            Remove FAQ
                          </button>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
                          <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>Question</label>
                          <textarea
                            className="page-editor-input"
                            value={row.question}
                            onChange={(event) => updateFaqRow(row.key, "question", event.target.value)}
                            rows={2}
                          />
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>Answer</label>
                          <textarea
                            className="page-editor-input"
                            value={row.answer}
                            onChange={(event) => updateFaqRow(row.key, "answer", event.target.value)}
                            rows={3}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
                    <h3 style={{ fontSize: 14, fontWeight: 600, margin: "0 0 10px", color: "var(--text-primary)" }}>Other content</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                      {selectedSection.fields
                        .filter(
                          (field) =>
                            (field.tag || "").toLowerCase() !== "summary" &&
                            !((field.tag || "").toLowerCase() === "div" && /answer/i.test(field.label || ""))
                        )
                        .map((field) => (
                          <div key={field.id} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                              <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>
                                {fieldLabel(selectedSection, field, 0)}
                              </label>
                              <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{fieldHelper(selectedSection, field)}</span>
                            </div>
                            <input
                              className="page-editor-input"
                              value={valueOf(selectedSection, field.id)}
                              onChange={(event) => updateFaqField(field.id, event.target.value)}
                            />
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  {selectedSection.fields.length === 0 ? (
                    <div style={{ padding: 20, textAlign: "center", border: "1px dashed var(--border)", borderRadius: 8 }}>
                      <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 12px" }}>
                        This section has no fields yet. Add a text field to start editing it.
                      </p>
                      <button type="button" className="btn btn-primary" onClick={handleAddTextField}>
                        <AdminIcon name="plus" size={14} /> + Add text field
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                      {visibleGroups.map((group, groupIndex) => (
                        <div key={`${group.type}-${group.cardIndex}-${groupIndex}`} className="page-editor-cardgroup">
                          {group.cardIndex > 0 && (
                            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)", marginBottom: 10 }}>Card {group.cardIndex}</div>
                          )}
                          {group.fields.map((field) => {
                            const tag = (field.tag || "").toLowerCase();
                            const attr = (field.attr || "").toLowerCase();
                            const value = valueOf(selectedSection, field.id);
                            const isImageSrc = tag === "img" && attr === "src";
                            const isImageAlt = tag === "img" && attr === "alt";
                            const isLinkUrl = tag === "a" && attr === "href";
                            const isEmbed = tag === "iframe" || tag === "source";
                            const isInput = tag === "input";
                            const rows = Math.min(6, Math.max(2, Math.ceil(String(value).length / 65)));
                            return (
                              <div key={field.id} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                                  <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>
                                    {fieldLabel(selectedSection, field, group.cardIndex)}
                                  </label>
                                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{fieldHelper(selectedSection, field)}</span>
                                </div>
                                {isImageSrc ? (
                                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                                    <input
                                      className="page-editor-input"
                                      value={value}
                                      onChange={(event) => updateFieldValue(selectedSection.id, field.id, event.target.value)}
                                      placeholder="/uploads/image.jpg or https://…"
                                    />
                                    <button
                                      type="button"
                                      className="btn btn-secondary"
                                      style={{ fontSize: 12, padding: "6px 10px" }}
                                      onClick={() => openImagePicker(selectedSection.id, field.id, value)}
                                    >
                                      <AdminIcon name="upload" size={14} /> Choose image
                                    </button>
                                    {value && (
                                      <div
                                        style={{
                                          width: 72,
                                          height: 48,
                                          backgroundImage: `url("${value}")`,
                                          backgroundSize: "cover",
                                          backgroundPosition: "center",
                                          border: "1px solid var(--border)",
                                          borderRadius: 4,
                                        }}
                                      />
                                    )}
                                  </div>
                                ) : isImageAlt || isLinkUrl || isEmbed || isInput ? (
                                  <input
                                    className="page-editor-input"
                                    value={value}
                                    onChange={(event) => updateFieldValue(selectedSection.id, field.id, event.target.value)}
                                  />
                                ) : (
                                  <textarea
                                    className="page-editor-input"
                                    value={value}
                                    onChange={(event) => updateFieldValue(selectedSection.id, field.id, event.target.value)}
                                    rows={rows}
                                  />
                                )}
                                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{String(value).length} characters</div>
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  )}

                  <details
                    open={advancedOpen}
                    onToggle={(event) => setAdvancedOpen(event.currentTarget.open)}
                    style={{ marginTop: 16, border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}
                  >
                    <summary style={{ cursor: "pointer", fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                      Advanced HTML
                    </summary>
                    <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "8px 0" }}>
                      Replace this section with raw HTML. The editor fields are ignored while custom HTML is active.
                    </p>
                    <textarea
                      className="page-editor-input"
                      style={{ minHeight: 180, fontFamily: "monospace", fontSize: 12 }}
                      value={advancedOpen ? selectedSection.customHtml || "" : ""}
                      onChange={(event) => setAdvancedDraft(event.target.value)}
                      placeholder="<section><h1>Title</h1><p>Content</p></section>"
                    />
                    <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                      <button type="button" className="btn btn-primary" style={{ fontSize: 12 }} onClick={handleAdvancedApply}>
                        Apply HTML
                      </button>
                      <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={handleAdvancedClear}>
                        Clear HTML
                      </button>
                    </div>
                  </details>
                </div>
              )}
            </>
          ) : (
            <div style={{ padding: 24, textAlign: "center", color: "var(--text-muted)" }}>Select a section to edit.</div>
          )}
        </div>

        <div className="admin-card page-editor-col" style={{ overflowY: "auto", padding: 16, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0, color: "var(--text-primary)" }}>Live preview</h3>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ fontSize: 11, padding: "4px 8px" }}
                onClick={() => setDevice("desktop")}
              >
                Desktop
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ fontSize: 11, padding: "4px 8px" }}
                onClick={() => setDevice("mobile")}
              >
                Mobile 375
              </button>
              <button type="button" className="btn btn-secondary" style={{ fontSize: 11, padding: "4px 8px" }} onClick={handleTogglePreview} disabled={saving}>
                {previewOpen ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <div
            style={{
              flex: 1,
              minHeight: 320,
              overflow: "hidden",
              border: "1px solid var(--border)",
              borderRadius: 8,
              background: "#fff",
              position: "relative",
              display: "flex",
              justifyContent: "center",
            }}
          >
            {previewOpen && previewUrl ? (
              <iframe
                src={previewUrl}
                title="Live preview"
                style={{
                  width: device === "mobile" ? 375 : "100%",
                  height: "100%",
                  maxWidth: device === "mobile" ? 375 : "none",
                  border: "none",
                  background: "#fff",
                }}
              />
            ) : (
              <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", textAlign: "center", padding: 16 }}>
                <AdminIcon name="file" size={28} style={{ opacity: 0.3, marginBottom: 8 }} />
                <p style={{ margin: 0, fontSize: 13 }}>Click “Show preview” to check this page</p>
                <p style={{ margin: "6px 0 0", fontSize: 11 }}>Preview shows the last saved version.</p>
              </div>
            )}
          </div>
          {saveError && (
            <div style={{ marginTop: 10, padding: "8px 10px", borderRadius: 6, background: "#FEE2E2", color: "#B91C1C", fontSize: 12, fontWeight: 600 }}>
              {saveError}
            </div>
          )}
          <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
            <span className={`status-pill ${statusTone}`} style={{ fontSize: 11 }}>
              {status}
            </span>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
              {statusHint}
            </span>
          </div>
        </div>
      </div>

      <Modal
        open={addSectionOpen}
        title="Add section"
        message="Choose the kind of section to add. It appears at the end of this page."
        cancelLabel="Cancel"
        hideConfirm
        onConfirm={() => {}}
        onCancel={() => setAddSectionOpen(false)}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
          {NEW_SECTION_TYPES.map((type) => (
            <button
              key={type.key}
              type="button"
              onClick={() => handleAddSection(type.key)}
              className="btn btn-secondary"
              style={{ width: "100%", textAlign: "left", fontSize: 13, padding: "8px 12px" }}
            >
              {type.label}
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={duplicateOpen}
        title="Duplicate page"
        message="Enter a name for the copied page."
        confirmLabel="Duplicate"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDuplicate}
        onCancel={() => setDuplicateOpen(false)}
      >
        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>Page name</label>
          <input className="page-editor-input" value={duplicateName} onChange={(event) => setDuplicateName(event.target.value)} />
          {formError && <div style={{ fontSize: 12, color: "#B91C1C" }}>{formError}</div>}
        </div>
      </Modal>

      <Modal
        open={deleteOpen}
        title="Delete page?"
        message="This will remove the page and its content from the website. This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteOpen(false)}
      >
        {formError && <div style={{ marginTop: 10, fontSize: 12, color: "#B91C1C" }}>{formError}</div>}
      </Modal>

      <Modal
        open={addCountryOpen}
        title="Add country"
        message="Enter a country name. A new country page is created from the shared template."
        confirmLabel="Create"
        cancelLabel="Cancel"
        onConfirm={handleCreateCountry}
        onCancel={() => {
          setAddCountryOpen(false);
          setFormError("");
        }}
      >
        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>Country name</label>
          <input
            className="page-editor-input"
            value={newCountryName}
            onChange={(event) => setNewCountryName(event.target.value)}
            placeholder="e.g. Germany"
          />
          {formError && <div style={{ fontSize: 12, color: "#B91C1C" }}>{formError}</div>}
        </div>
      </Modal>

      <ImagePickerModal
        key={imageModal ? `${imageModal.sectionId}:${imageModal.fieldId}` : "none"}
        open={Boolean(imageModal)}
        initialUrl={imageModal?.url || ""}
        media={media}
        loading={mediaLoading}
        onClose={() => setImageModal(null)}
        onSelect={selectImage}
      />
    </div>
  );
}