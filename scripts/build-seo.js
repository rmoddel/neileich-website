import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { getPageSeo, pageOutputPath, privatePaths, publicPages, siteUrl } from '../src/siteSeo.js'

const output = new URL('../dist/', import.meta.url)
const template = await readFile(new URL('index.html', output), 'utf8')
const vercel = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function renderHead(path) {
  const { title, tags, jsonLd } = getPageSeo(path)
  let html = template.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
  for (const [tag, key, name, attribute, value] of tags) {
    const pattern = new RegExp(`<${tag} ${key}="${name}"[^>]*>`)
    if (!pattern.test(html)) throw new Error(`Missing metadata template tag: ${name}`)
    html = html.replace(pattern, () => `<${tag} ${key}="${name}" ${attribute}="${escapeHtml(value)}" />`)
  }
  const structuredTag = /<script id="page-structured-data" type="application\/ld\+json">[\s\S]*?<\/script>/
  if (!structuredTag.test(html)) throw new Error('Missing structured data template tag')
  const json = JSON.stringify(jsonLd).replaceAll('<', '\\u003c')
  return html.replace(structuredTag, () => `<script id="page-structured-data" type="application/ld+json">${json}</script>`)
}

for (const path of [...Object.keys(publicPages), ...privatePaths]) {
  const destination = pageOutputPath(path)
  const parent = publicPages[path]?.parent
  const source = parent ? `${parent}/:slug` : path
  if (path !== '/' && !vercel.rewrites.some(rule => rule.source === source && rule.destination === pageOutputPath(source))) {
    throw new Error(`Missing production rewrite: ${path} to ${destination}`)
  }
  const file = new URL(destination.slice(1), output)
  await mkdir(new URL('.', file), { recursive: true })
  await writeFile(file, renderHead(path))
}

const sitemap = Object.keys(publicPages).map(path => `  <url><loc>${escapeHtml(siteUrl + path)}</loc></url>`).join('\n')
await writeFile(new URL('sitemap.xml', output), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap}
</urlset>
`)
