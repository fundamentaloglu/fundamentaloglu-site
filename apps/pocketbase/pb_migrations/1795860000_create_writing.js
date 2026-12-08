/// <reference path="../pb_data/types.d.ts" />
// Yazılar (personal writing): two collections.
//   post_categories - one record per category; names in both languages, slug made by the hook.
//   posts           - one record per post, per language (lang = tr | en).
// Visitors can only read published posts whose date has come; only the superuser writes.
migrate((app) => {
  let categories;
  try { categories = app.findCollectionByNameOrId('post_categories'); } catch (_) {}
  if (!categories) {
    app.save(new Collection({
      name: 'post_categories',
      type: 'base',
      listRule: '',
      viewRule: '',
      createRule: null,
      updateRule: null,
      deleteRule: null,
      fields: [
        { name: 'name_tr', type: 'text', required: true, max: 120, presentable: true, help: 'Kategorinin Türkçe adı' },
        { name: 'name_en', type: 'text', max: 120, help: 'English name (optional)' },
        { name: 'slug', type: 'text', max: 100, help: 'Boş bırakın: adından otomatik üretilir' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_post_categories_slug ON post_categories (slug) WHERE slug != ''"],
    }));
    categories = app.findCollectionByNameOrId('post_categories');
  }

  let posts;
  try { posts = app.findCollectionByNameOrId('posts'); } catch (_) {}
  if (!posts) {
    app.save(new Collection({
      name: 'posts',
      type: 'base',
      listRule: "published = true && published_at != '' && published_at <= @now",
      viewRule: "published = true && published_at != '' && published_at <= @now",
      createRule: null,
      updateRule: null,
      deleteRule: null,
      fields: [
        { name: 'title', type: 'text', required: true, max: 200, presentable: true, help: 'Yazının başlığı' },
        { name: 'lang', type: 'select', required: true, maxSelect: 1, values: ['tr', 'en'], help: 'tr = Türkçe, en = English. Her dil sürümü ayrı bir kayıttır' },
        { name: 'slug', type: 'text', max: 120, help: 'Adres kısmı. Boş bırakın: başlıktan otomatik üretilir' },
        { name: 'excerpt', type: 'text', max: 600, help: 'Listede görünen kısa giriş. Boş bırakılırsa metnin başı kullanılır' },
        { name: 'body', type: 'editor', required: true, convertURLs: false, help: 'Yazının tamamı. Word veya Google Docs’tan yapıştırabilirsiniz' },
        { name: 'published', type: 'bool', help: 'İşaretlenince yayınlanır. İşaretsiz = taslak' },
        { name: 'published_at', type: 'date', help: 'Yayın tarihi. Gelecek bir tarih verirseniz o güne kadar görünmez. Boş bırakılırsa şimdi' },
        { name: 'categories', type: 'relation', collectionId: categories.id, maxSelect: 10, cascadeDelete: false, help: 'Bir veya birkaç kategori' },
        { name: 'cover', type: 'file', maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], thumbs: ['800x0', '1600x0'], help: 'İsteğe bağlı kapak görseli (en çok 5 MB)' },
        { name: 'cover_alt', type: 'text', max: 200, help: 'Kapak görselinin kısa açıklaması' },
        { name: 'featured', type: 'bool', help: 'Ana sayfada öne çıkan yazı' },
        { name: 'seo_title', type: 'text', max: 120, help: 'İsteğe bağlı. Boşsa başlık kullanılır' },
        { name: 'seo_description', type: 'text', max: 300, help: 'İsteğe bağlı. Boşsa kısa giriş kullanılır' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        "CREATE UNIQUE INDEX idx_posts_lang_slug ON posts (lang, slug) WHERE slug != ''",
        'CREATE INDEX idx_posts_published_at ON posts (published, published_at)',
      ],
    }));
    posts = app.findCollectionByNameOrId('posts');

    // A relation to its own collection needs the collection id, so it is added after the first save.
    posts.fields.add(new RelationField({
      name: 'translation',
      collectionId: posts.id,
      maxSelect: 1,
      cascadeDelete: false,
      help: 'İsteğe bağlı: bu yazının diğer dildeki karşılığı',
    }));
    app.save(posts);
  }
}, (app) => {
  for (const name of ['posts', 'post_categories']) {
    try { app.delete(app.findCollectionByNameOrId(name)); } catch (_) {}
  }
});
