export type BlogHeading = {
  id: string;
  text: string;
};

const H2_PATTERN = /<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi;
const ID_ATTR = /\sid=(["'])(.*?)\1/i;

const decodeHtml = (value: string) =>
  value
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number(code)),
    )
    .replace(/\s+/g, " ")
    .trim();

const slugify = (text: string) => {
  const slug = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "section";
};

const uniqueId = (base: string, used: Set<string>) => {
  let id = base;
  let n = 2;
  while (used.has(id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
};

const escapeAttr = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

/** Pull h2s out of rendered article HTML and give each heading a jump id. */
export function withBlogHeadingIds(html: string): {
  html: string;
  headings: BlogHeading[];
} {
  const used = new Set<string>();
  const headings: BlogHeading[] = [];

  const nextHtml = html.replace(
    H2_PATTERN,
    (full, rawAttrs: string | undefined, inner: string) => {
      const text = decodeHtml(inner);
      if (!text) return full;

      const attrs = rawAttrs ?? "";
      const existingId = attrs.match(ID_ATTR)?.[2]?.trim();
      const id = uniqueId(existingId || slugify(text), used);
      headings.push({ id, text });

      const cleanedAttrs = attrs.replace(ID_ATTR, "");
      return `<h2 id="${escapeAttr(id)}"${cleanedAttrs}>${inner}</h2>`;
    },
  );

  return { html: nextHtml, headings };
}
