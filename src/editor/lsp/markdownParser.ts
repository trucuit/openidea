/** Markdown → sanitized HTML (marked + DOMPurify); loaded on demand by `markdown.ts`. */
import { Marked } from "marked";
import DOMPurify from "dompurify";
import { mathExtension } from "./markdownMath";
import { renderMath } from "./renderMarkdownMath";

/** DOMPurify's default link schemes plus `file:` and jdtls' `jdt:` (library classes). */
const ALLOWED_URI = /^(?:(?:(?:f|ht)tps?|mailto|tel|file|jdt):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i;

// Servers escape literal brackets in hover signatures (`\[`), see `isPaddedBracketMath`.
const marked = new Marked({ gfm: true, breaks: false }).use(mathExtension({ strictBrackets: true }));

let purifier: ReturnType<typeof DOMPurify> | null = null;
function getPurifier(): ReturnType<typeof DOMPurify> {
  if (purifier) return purifier;
  const p = DOMPurify(window);
  p.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      node.setAttribute("rel", "noopener noreferrer");
    }
    if (node.tagName === "IMG") {
      // Strip C0 control/whitespace bytes before scheme check (browsers ignore <= 0x20 in URLs).
      const src = [...(node.getAttribute("src") ?? "")].filter((c) => c.charCodeAt(0) > 32).join("");
      if (/^(?:file|ftp):/i.test(src)) {
        node.removeAttribute("src");
      } else if (src) {
        node.setAttribute("referrerpolicy", "no-referrer");
      }
    }
  });
  purifier = p;
  return p;
}

export function markdownToSafeHtml(markdown: string): string {
  const html = marked.parse(markdown, { async: false }) as string;
  // Comments and docs come from anyone; a `<style>` here would restyle the whole IDE.
  const root = getPurifier().sanitize(html, {
    USE_PROFILES: { html: true },
    ALLOWED_URI_REGEXP: ALLOWED_URI,
    ADD_ATTR: ["data-math"],
    FORBID_TAGS: ["style", "form", "audio", "video", "source", "iframe", "object", "embed"],
    FORBID_ATTR: ["style", "srcset", "poster"],
    RETURN_DOM: true,
  }) as HTMLElement;
  renderMath(root);
  return root.innerHTML;
}
