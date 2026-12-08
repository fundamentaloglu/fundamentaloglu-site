/// <reference path="../pb_data/types.d.ts" />
// Writing section: fills in the slug (URL part) and the publish date so nobody has to type them.
// Runs on every save of a record, whether it comes from the dashboard or from data promotion.

onRecordCreate((e) => {
  require(`${__hooks}/posts-lib.js`).preparePost(e.app, e.record)
  e.next()
}, 'posts')

onRecordUpdate((e) => {
  require(`${__hooks}/posts-lib.js`).preparePost(e.app, e.record)
  e.next()
}, 'posts')

onRecordCreate((e) => {
  require(`${__hooks}/posts-lib.js`).prepareCategory(e.app, e.record)
  e.next()
}, 'post_categories')

onRecordUpdate((e) => {
  require(`${__hooks}/posts-lib.js`).prepareCategory(e.app, e.record)
  e.next()
}, 'post_categories')
