import sanitize from "sanitize-html";

const LEGACY_SPLIT = /\/n(?=\s|\\|$)|\\r\\n|\\n|\r?\n/;
const HAS_HTML = /<\/?(p|ul|ol|li|strong|em|b|i|br|h[1-6])\b/i;

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Text cũ ("a /n\r\n b") => <ul><li>..</li></ul>; HTML mới giữ nguyên
export const descriptionToHtml = (desc?: string | null): string => {
  if (!desc?.trim()) return "";
  if (HAS_HTML.test(desc)) return desc;
  const lines = desc
    .split(LEGACY_SPLIT)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return "";
  return `<ul>${lines.map((l) => `<li><p>${escapeHtml(l)}</p></li>`).join("")}</ul>`;
};

export const sanitizeHtml = (html: string) =>
  sanitize(html, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li"],
    allowedAttributes: {},
  });
// "<p></p>" hoặc chỉ có &nbsp; cũng tính là rỗng
export const isDescriptionEmpty = (desc?: string | null) =>
  !desc ||
  desc
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim().length === 0;

// Class hiển thị chung cho editor và modal (Tailwind preflight đã xóa style của ul/ol)
export const RICH_CLS =
  "[&_p]:my-1 [&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_li>p]:my-0 [&_strong]:font-bold [&_em]:italic";
