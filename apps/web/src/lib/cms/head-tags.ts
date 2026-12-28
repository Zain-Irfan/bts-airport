const PROP_NAMES: Record<string, string> = {
  "http-equiv": "httpEquiv",
  crossorigin: "crossOrigin",
  referrerpolicy: "referrerPolicy",
  hreflang: "hrefLang",
};
const ALLOWED = new Set([
  "name", "content", "property", "http-equiv", "rel", "href", "type", "sizes", "media", "as", "crossorigin",
  "integrity", "referrerpolicy", "hreflang", "title",
]);

/** Reads <meta> and <link> tags out of pasted HTML, as React props. */
export function parseHeadTags(html: string): { tag: "meta" | "link"; props: Record<string, string> }[] {
  const withoutScripts = html.replace(/<!--[\s\S]*?-->|<(script|style|noscript)\b[\s\S]*?<\/\1\s*>/gi, "");
  return [...withoutScripts.matchAll(/<(meta|link)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)].map(([, tag, attrs]) => {
    const props: Record<string, string> = {};
    for (const [, rawName, dq, sq, bare] of attrs.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
      const name = rawName.toLowerCase();
      if (ALLOWED.has(name)) props[PROP_NAMES[name] ?? name] = (dq ?? sq ?? bare ?? "").replace(/&amp;/g, "&");
    }
    return { tag: tag.toLowerCase() as "meta" | "link", props };
  });
}
