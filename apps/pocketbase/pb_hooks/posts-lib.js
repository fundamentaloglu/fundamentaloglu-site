// Helpers for posts.pb.js. Hook handlers run isolated, so they require this file inside the handler.

const MAP = {
  'ç': 'c', 'Ç': 'c', 'ğ': 'g', 'Ğ': 'g', 'ı': 'i', 'İ': 'i', 'I': 'i', 'ö': 'o', 'Ö': 'o', 'ş': 's', 'Ş': 's', 'ü': 'u', 'Ü': 'u',
  'á': 'a', 'à': 'a', 'â': 'a', 'ä': 'a', 'ã': 'a', 'å': 'a', 'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e',
  'í': 'i', 'ì': 'i', 'î': 'i', 'ï': 'i', 'ó': 'o', 'ò': 'o', 'ô': 'o', 'õ': 'o', 'ú': 'u', 'ù': 'u', 'û': 'u',
  'ñ': 'n', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe',
}

function slugify(text) {
  let out = ''
  for (const ch of String(text || '')) out += MAP[ch] !== undefined ? MAP[ch] : ch
  return out
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '')
}

function exists(app, collection, filter, params) {
  try {
    return app.findFirstRecordByFilter(collection, filter, params)
  } catch (_) {
    return null
  }
}

// Keeps the slug URL-safe and unique (inside the language for posts), adding -2, -3 ... when taken.
function uniqueSlug(app, record, collection, base, scope) {
  const fallback = collection === 'posts' ? 'yazi' : 'kategori'
  const root = base || fallback
  let candidate = root
  for (let n = 2; n < 500; n++) {
    const params = { slug: candidate, id: record.id, lang: scope }
    const filter = scope
      ? 'lang = {:lang} && slug = {:slug} && id != {:id}'
      : 'slug = {:slug} && id != {:id}'
    if (!exists(app, collection, filter, params)) return candidate
    candidate = `${root}-${n}`
  }
  return `${root}-${record.id}`
}

function preparePost(app, record) {
  const lang = record.getString('lang')
  const typed = record.getString('slug')
  const base = slugify(typed) || slugify(record.getString('title'))
  record.set('slug', uniqueSlug(app, record, 'posts', base, lang))

  if (record.getBool('published') && record.getString('published_at') === '') {
    record.set('published_at', new DateTime())
  }
}

function prepareCategory(app, record) {
  const typed = record.getString('slug')
  const base = slugify(typed) || slugify(record.getString('name_en')) || slugify(record.getString('name_tr'))
  record.set('slug', uniqueSlug(app, record, 'post_categories', base, ''))
}

module.exports = { slugify, preparePost, prepareCategory }
