type Entry = {
  url: string;
  name: string;
  desc: string;
  category: string;
  text: string;
  aliases: string[];
  sections: { id: string; title: string; start: number; length: number }[];
};
const dialog = document.querySelector("dialog")!;
let cache: Promise<Entry[]> | undefined;
async function init(el: HTMLElement) {
  if (el.querySelector("input")) {
    el.querySelector("input")!.focus();
    return;
  }
  el.textContent = "正在读取本地索引…";
  try {
    const list: Entry[] = await (cache ??= fetch("/search-index.json").then(
      (r) => r.json(),
    ));
    el.innerHTML =
      '<div class="fields"><label>搜索关键词<input type="search" placeholder="输入品牌、价格或问题"></label><label>分类<select><option value="">全部分类</option></select></label></div><div role="status"></div><div class="hits"></div>';
    const input = el.querySelector("input")!,
      select = el.querySelector("select")!,
      hits = el.querySelector(".hits")!;
    if (dialog.open) input.focus();
    for (const k of new Set(list.map((e) => e.category)))
      select.add(new Option(k, k));
    function show() {
      const q = input.value.toLowerCase().trim();
      const terms = [
        ...new Intl.Segmenter("zh", { granularity: "word" }).segment(q),
      ]
        .filter(
          (t) =>
            t.isWordLike &&
            !/^(怎么|的|是|和|吗|了|能|我|多少|该|要|用|如何|为什么|一个)$/.test(
              t.segment,
            ),
        )
        .map((t) => t.segment);
      const entries = list
        .filter((e) => !select.value || e.category === select.value)
        .map((e) => {
          const rank = [e.name, ...e.aliases, e.desc, e.text]
            .map((s) => s.toLowerCase())
            .findIndex((s) => s.includes(q));
          const text = (e.name + " " + e.desc + " " + e.text).toLowerCase();
          const score = terms.filter((term) => text.includes(term)).length;
          const near =
            q.length >= 4 &&
            /[一-鿿]/.test(q) &&
            terms.length >= 2 &&
            score >= Math.ceil(terms.length * 0.7);
          return {
            e,
            rank: rank >= 0 ? rank : near ? 6 - score / terms.length : -1,
          };
        })
        .filter((x) => x.rank >= 0)
        .sort((a, b) => a.rank - b.rank);
      el.querySelector("[role=status]")!.textContent = entries.length
        ? q || select.value
          ? "找到 " + entries.length + " 条结果"
          : "推荐阅读 · 输入时自动联想"
        : "没有找到结果，试试更短的词或切换分类。";
      hits.replaceChildren();
      function highlight(parent: HTMLElement, s: string) {
        const index = s.toLowerCase().indexOf(q);
        if (!q || index < 0) {
          parent.textContent = s;
          return;
        }
        const mark = document.createElement("mark");
        mark.textContent = s.slice(index, index + q.length);
        parent.append(s.slice(0, index), mark, s.slice(index + q.length));
      }
      for (const { e } of entries.slice(
        0,
        q || select.value ? entries.length : 6,
      )) {
        const link = document.createElement("a"),
          info = document.createElement("small");

        const pos = q ? e.text.toLowerCase().indexOf(q) : -1;
        const section =
          pos < 0
            ? undefined
            : e.sections.find(
                (s) =>
                  s.start >= 0 && pos >= s.start && pos < s.start + s.length,
              );
        link.href = e.url + (section ? "#" + section.id : "");
        highlight(
          link,
          e.category + " · " + e.name + (section ? " / " + section.title : ""),
        );
        if (dialog.open) link.addEventListener("click", () => dialog.close());
        highlight(
          info,
          pos < 0 ? e.desc : e.text.slice(Math.max(pos - 20, 0), pos + 48),
        );
        link.append(info);
        hits.append(link);
      }
    }
    input.oninput = select.onchange = show;
    input.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        hits.querySelector("a")?.click();
      }
    };
    el.onkeydown = (e) => {
      if (!["ArrowDown", "ArrowUp"].includes(e.key) || e.target === select)
        return;
      e.preventDefault();
      const links = [input, ...hits.querySelectorAll("a")];
      links[
        Math.max(
          0,
          Math.min(
            links.length - 1,
            links.indexOf(document.activeElement as HTMLInputElement) +
              (e.key === "ArrowDown" ? 1 : -1),
          ),
        )
      ].focus();
    };
    show();
  } catch {
    cache = undefined;
    el.textContent = "读取索引失败，请刷新后重试。";
  }
}
function open() {
  if (!dialog.open) dialog.showModal();
  init(dialog.querySelector(".searchbox")!);
}
document.querySelector<HTMLElement>("#search")!.onclick = open;
document.querySelector<HTMLElement>("#close")!.onclick = () => dialog.close();
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    open();
  }
  if (e.key === "Escape" && dialog.open) {
    e.preventDefault();
    dialog.close();
    return;
  }
  if (e.key === "Escape" && !dialog.open)
    document.querySelector<HTMLElement>("#menu[aria-expanded=true]")?.click();
});
const page = document.querySelector<HTMLElement>("main .searchbox");
if (page) init(page);
