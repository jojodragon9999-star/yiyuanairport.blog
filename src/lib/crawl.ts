// Private builds always stay closed. Public search results must expose noindex to crawlers.
export function robotsFile(isPublic: boolean, domain: string) {
  return (
    "User-agent: *\n" +
    (isPublic
      ? "Allow: /\nSitemap: " + domain + "/sitemap.xml\n"
      : "Disallow: /\n")
  );
}
export function excludeFromIndex(isPublic: boolean, path: string) {
  return !isPublic || ["/search/", "/404/"].includes(path.split("?")[0]);
}
