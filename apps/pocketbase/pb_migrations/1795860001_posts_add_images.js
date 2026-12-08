/// <reference path="../pb_data/types.d.ts" />
// Yazılar: a field for images used inside the text. The text refers to them by position,
// e.g. <img src="gorsel:1">, and the site turns that into the uploaded file's address.
migrate((app) => {
  const posts = app.findCollectionByNameOrId('posts');
  if (posts.fields.getByName('images')) return;

  posts.fields.add(new FileField({
    name: 'images',
    maxSelect: 20,
    maxSize: 5242880,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    thumbs: ['800x0', '1600x0'],
    help: 'Metin içinde kullanılan görseller. Metinde sırasıyla gorsel:1, gorsel:2 diye anılır (en çok 5 MB)',
  }));
  app.save(posts);
}, (app) => {
  try {
    const posts = app.findCollectionByNameOrId('posts');
    posts.fields.removeByName('images');
    app.save(posts);
  } catch (_) {}
});
