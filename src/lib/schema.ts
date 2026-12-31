import { offers as catalog } from "../data/market";
import { brands } from "../data/db";
import { studies } from "../content/research";
import { clients } from "../content/clients";
import { domain } from "../site.config";
import type { Page } from "./ui";
export function entities(p: Page) {
  const brand = brands.find((b) => b.url === p.url);
  const client = clients.find((c) => "/clients/" + c[0] + "/" === p.url);
  const study = studies.find((s) => "/research/" + s.slug + "/" === p.url);
  if (brand)
    return [
      {
        "@type": "Brand",
        name: brand.name,
        alternateName: brand.aliases,
        description: brand.description,
        url: domain + brand.url,
        "@id": domain + brand.url + "#entity",
      },
      list(
        catalog(brand).map((x) => ({
          name: x.brand + " " + x.name,
          url: brand.url,
        })),
      ),
    ];
  if (client)
    return [
      {
        "@type": "SoftwareApplication",
        name: client[1],
        operatingSystem: client[2]
          .split(" ")
          .filter((t) => t !== "路由器及其他"),
        applicationCategory: "UtilitiesApplication",
        description: client[4],
        url: client[3],
      },
    ];
  if (study)
    return [
      {
        "@type": "Dataset",
        name: p.name,
        description: p.desc + " " + study.method,
        url: domain + p.url,
        creator: { "@id": domain + "/#org" },
        variableMeasured: study.labels,
        distribution: {
          "@type": "DataDownload",
          encodingFormat: "application/json",
          contentUrl: domain + "/data/" + study.slug + ".json",
        },
      },
    ];
  if (p.url === "/brands/" || p.url === "/recommend/") return [list(brands)];
  return [];
}
function list(items: { name: string; url: string }[]) {
  return {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map(({ name, url }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      url: domain + url,
    })),
  };
}
