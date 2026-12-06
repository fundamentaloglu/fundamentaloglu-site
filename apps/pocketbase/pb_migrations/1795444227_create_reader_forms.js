migrate((app) => {
 for (const name of ['reader_contacts', 'guide_requests']) {
  let existing; try { existing = app.findCollectionByNameOrId(name); } catch (_) {}
  if (!existing) app.save(new Collection({name, type:'base', listRule:null, viewRule:null, createRule:'', updateRule:null, deleteRule:null, fields:[{name:'email',type:'email',required:true},{name:'name',type:'text',max:200},{name:'message',type:'text',max:5000},{name:'locale',type:'text',max:5},{name:'consent',type:'bool'},{name:'created',type:'autodate',onCreate:true,onUpdate:false},{name:'updated',type:'autodate',onCreate:true,onUpdate:true}]}));
 }
}, (app) => { for (const name of ['reader_contacts','guide_requests']) { try { app.delete(app.findCollectionByNameOrId(name)); } catch (_) {} } });
