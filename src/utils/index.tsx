// export function createPageUrl(path: string) {

//   path = path.replace(/^\/|\/$/g, "");

//   path = path.toLowerCase().replace(/ /g, "-");

//   const [basePath, queryString] = path.split("?");

//   return {
//     pathname: `/${basePath}`,
//     query: queryString
//       ? Object.fromEntries(new URLSearchParams(queryString))
//       : {},
//   };
// }

// Usage with Next.js Link:
// <Link href={createPageUrl('ServiceDetails?id=123')} />

export function createPageUrl(pageName: string) {
  return "/" + pageName.toLowerCase().replace(/ /g, "-");
}
