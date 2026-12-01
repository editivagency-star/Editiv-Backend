const HTML_ESCAPE_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(val) {
  if (val === null || val === undefined) return "";
  return String(val).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

function isNonEmptyString(val) {
  return typeof val === "string" && val.trim().length > 0;
}

function getFrontendUrl() {
  return (process.env.FRONTEND_URL || "https://editiv.com").replace(/\/$/, "");
}

module.exports = {
  escapeHtml,
  isNonEmptyString,
  getFrontendUrl,
};
