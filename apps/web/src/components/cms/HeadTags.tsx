import { createElement } from "react";
import { parseHeadTags } from "@/lib/cms/head-tags";

/** The <meta> and <link> tags from the custom head code, in the server HTML so verification tools find them. */
export function HeadTags({ html }: { html: string }) {
  return parseHeadTags(html).map(({ tag, props }, i) => createElement(tag, { key: i, ...props }));
}
