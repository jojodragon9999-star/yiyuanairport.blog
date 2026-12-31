import { pages } from "../lib/pages";
import { JSDOM } from "jsdom";
export const GET = () =>
  new Response(
    JSON.stringify(
      pages
        .filter((p) => !["/404/", "/search/", "/sitemap/"].includes(p.url))
        .map(({ url, name, desc, body, category, aliases = [], faq = [] }) => {
          const doc = JSDOM.fragment(body);
          doc
            .querySelectorAll(
              "aside,svg,button,input,form,.offer,[hidden],.sr,.btn,.actions,small,[data-connection],.links,script,style",
            )
            .forEach((n) => n.remove());
          const blocks = [...doc.querySelectorAll("h2,h3,p,li,tr")];
          const sections: { id: string; title: string; text: string }[] = [];
          let current: (typeof sections)[number] | undefined;
          const lines: string[] = [];
          for (const b of blocks) {
            const s =
              b.tagName === "TR"
                ? Array.from(b.children)
                    .map((c) => c.textContent)
                    .join(" ")
                : b.textContent!.trim();
            if (!s) continue;
            lines.push(s);
            if (b.tagName === "H2") {
              const id = b.id || b.closest("[id]")?.id;
              current = id ? { id, title: s, text: "" } : undefined;
              if (current) sections.push(current);
            }
            if (current) current.text += s + " ";
          }
          return {
            url,
            name,
            desc,
            category,
            aliases,
            text: lines.concat(faq.map(([q, a]) => q + " " + a)).join(" "),
            sections: sections.map(({ id, title, text }) => ({
              id,
              title,
              start: lines.join(" ").indexOf(text.trim()),
              length: text.trim().length,
            })),
          };
        }),
    ),
  );
