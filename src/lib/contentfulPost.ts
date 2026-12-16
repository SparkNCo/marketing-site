import { supabaseFunctionsUrl } from "./supabaseFunctionsUrl";

/**
 * Shared Contentful fetch via Supabase Edge Function `contentfull`.
 * @see Post1Client, blog/[slug].astro
 */

/** Content type for /post-1, /post-2, etc. (IG-style promos) */
export const CONTENTFUL_CONTENT_TYPE_SOCIAL_MEDIA_BLOG_PROMO = "igPost";

/** Content type for /blog/[slug] */
export const CONTENTFUL_CONTENT_TYPE_BLOG_POST = "blogPost";

export type ContentfulPostFields = {
  title?: string;
  author?: string;
  coverImage?: string;
  /** Markdown body - API may use any of these keys */
  content?: string;
  body?: string;
  markdown?: string;
  [key: string]: unknown;
};

/** Supabase Edge Functions expect the anon JWT (and often `apikey`) on every request. */
function contentfulAuthHeaders(): HeadersInit {
  const key = import.meta.env.PUBLIC_SUPABASE_KEY;
  if (!key) {
    return {};
  }
  return {
    Authorization: `Bearer ${key}`,
    apikey: key,
  };
}

/** Resolves to null when no entry has this url (the function answers 200 with `null`). */
export async function fetchPostByUrl(
  url: string,
  contentType: string,
): Promise<ContentfulPostFields | null> {
  const params = new URLSearchParams();
  params.set("url", url);
  params.set("contentType", contentType);

  const res = await fetch(
    `${supabaseFunctionsUrl("contentfull")}?${params.toString()}`,
    {
      headers: contentfulAuthHeaders(),
    },
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch post: ${res.status}`);
  }

  const json: unknown = await res.json();
  if (!json || typeof json !== "object" || Array.isArray(json)) {
    return null;
  }

  return json as ContentfulPostFields;
}

/** List entries by Contentful content type (e.g. landing posts grid). */
export async function fetchContentfulList(
  contentType: string,
): Promise<Record<string, unknown>[]> {
  const params = new URLSearchParams({ contentType });
  const res = await fetch(
    `${supabaseFunctionsUrl("contentfull")}?${params.toString()}`,
    {
      headers: contentfulAuthHeaders(),
    },
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch entries: ${res.status}`);
  }

  const json = await res.json();
  return Array.isArray(json) ? json : [];
}

/**
 * Slug for /blog/[slug] from an entry's `url` field. Editors sometimes type it
 * with a leading "/blog/" or "/"; null when the entry has no url.
 */
export function blogSlugFromUrl(url: unknown): string | null {
  if (typeof url !== "string") return null;
  const parts = url.trim().split("/").filter(Boolean);
  if (parts[0] === "blog") parts.shift();
  return parts.join("/") || null;
}

type RichTextNode = {
  nodeType: string;
  value?: string;
  marks?: { type: string }[];
  data?: { uri?: unknown };
  content?: RichTextNode[];
};

const escapeHtml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const MARK_TAGS: Record<string, string> = {
  bold: "strong",
  italic: "em",
  underline: "u",
  code: "code",
  superscript: "sup",
  subscript: "sub",
  strikethrough: "s",
};

const BLOCK_TAGS: Record<string, string> = {
  document: "",
  paragraph: "p",
  "heading-1": "h1",
  "heading-2": "h2",
  "heading-3": "h3",
  "heading-4": "h4",
  "heading-5": "h5",
  "heading-6": "h6",
  "unordered-list": "ul",
  "ordered-list": "ol",
  "list-item": "li",
  blockquote: "blockquote",
};

/** Only links a reader can safely follow (no javascript:, data:…). */
const safeHref = (uri: unknown): string | null => {
  if (typeof uri !== "string") return null;
  const u = uri.trim();
  return /^(https?:|mailto:|\/|#)/i.test(u) ? u : null;
};

function richTextToHtml(node: RichTextNode): string {
  if (node.nodeType === "text") {
    return (node.marks ?? []).reduce(
      (html, mark) => {
        const tag = MARK_TAGS[mark.type];
        return tag ? `<${tag}>${html}</${tag}>` : html;
      },
      escapeHtml(node.value ?? "").replaceAll("\n", "<br>"),
    );
  }

  const inner = (node.content ?? []).map(richTextToHtml).join("");

  if (node.nodeType === "hyperlink") {
    const href = safeHref(node.data?.uri);
    return href
      ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
      : inner;
  }
  if (node.nodeType === "hr") return "<hr>";

  const tag = BLOCK_TAGS[node.nodeType];
  // Unknown nodes (embedded entries/assets) keep their text, if any.
  return tag ? `<${tag}>${inner}</${tag}>` : inner;
}

// A line starting with "## Title", "- item", "1. item", "> quote" or "---".
const MARKDOWN_LINE_START = /^(?:#{1,6} |[-*+] |\d{1,3}\. |> |---)/;
// **bold** anywhere.
const MARKDOWN_BOLD = /\*\*[^*\n]+\*\*/;

const looksLikeMarkdown = (text: string) =>
  MARKDOWN_BOLD.test(text) ||
  text.split("\n").some((line) => MARKDOWN_LINE_START.test(line.trimStart()));

/**
 * Some posts have markdown pasted as plain text into the rich text editor:
 * only paragraphs of unformatted text whose content reads as markdown
 * ("## Title", "**bold**"). Returns that markdown, or null for a rich text
 * that uses the editor's own formatting.
 */
function markdownPastedAsRichText(doc: RichTextNode): string | null {
  const paragraphs: string[] = [];
  for (const block of doc.content ?? []) {
    if (block.nodeType !== "paragraph") return null;
    let text = "";
    for (const node of block.content ?? []) {
      if (node.nodeType !== "text" || (node.marks ?? []).length > 0) return null;
      text += node.value ?? "";
    }
    paragraphs.push(text);
  }
  const markdown = paragraphs.join("\n\n");
  return looksLikeMarkdown(markdown) ? markdown : null;
}

async function markdownToHtml(markdown: string): Promise<string> {
  const { marked } = await import("marked");
  return marked.parse(markdown);
}

export async function getHtmlFromPost(
  post: ContentfulPostFields,
): Promise<string> {
  const rich = post.content as unknown;
  if (
    rich &&
    typeof rich === "object" &&
    (rich as RichTextNode).nodeType === "document"
  ) {
    const pasted = markdownPastedAsRichText(rich as RichTextNode);
    return pasted ? markdownToHtml(pasted) : richTextToHtml(rich as RichTextNode);
  }

  const markdown = [post.content, post.body, post.markdown].find(
    (v): v is string => typeof v === "string" && v.trim() !== "",
  );
  if (!markdown) return "";
  return markdownToHtml(markdown);
}
