// Keep both standalone subdomain and nested staging builds supported.
const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
export function sitePath(url: string): string {
  return url.startsWith('/') && !url.startsWith('//') ? base + url : url;
}
export function siteHtml(html: string): string {
  if (!base) return html;
  return html.replace(/\b(href|src|poster)=(["'])(\/(?!\/)[^"']*)\2/gi, (_, attr, quote, url) => attr + '=' + quote + sitePath(url) + quote)
    .replace(/url\(\s*(["']?)(\/(?!\/)[^"'\s)]+)\1\s*\)/gi, (_, quote, url) => 'url(' + quote + sitePath(url) + quote + ')')
    .replace(/\bsrcset=(["'])(.*?)\1/gi, (_, quote, list) => 'srcset=' + quote + list.split(',').map((item: string) => item.replace(/^(\s*)(\/(?!\/)[^\s]+)(.*)$/, (_, space, url, rest) => space + sitePath(url) + rest)).join(',') + quote);
}
