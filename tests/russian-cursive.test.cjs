const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
test('Russian cursive covers only existing active words with continuous ordered strokes and real diacritics',()=>{
 const words=read('content/writing/russian-readings.json').entries,pack=read('content/writing/cyrillic-strokes.json'),g=pack.glyphs;
 const needed=new Set(Object.values(words).flatMap(w=>w.groups.flatMap(([letters])=>[...letters])));
 assert.equal(Object.keys(words).length,100);assert.equal(needed.size,47);assert.deepEqual(new Set(Object.keys(g)),needed);assert.equal(pack.viewBox,109);assert.match(pack.attribution.title,/school-cursive/);
 for(const [letter,paths] of Object.entries(g)){assert.ok(paths.length,letter);for(const d of paths){assert.equal((d.match(/M/g)||[]).length,1,letter);assert.ok(/^M[\d. -]+[CLQ]/.test(d),letter);}}
 assert.deepEqual(g['\u0451'].slice(0,-2),g['\u0435']);assert.equal(g['\u0451'].length,g['\u0435'].length+2);
 assert.deepEqual(g['\u0439'].slice(0,-1),g['\u0438']);assert.equal(g['\u0439'].length,g['\u0438'].length+1);
 for(const [a,b] of [['\u0442','\u0448'],['\u043f','\u0438'],['\u0446','\u0438'],['\u0449','\u0448'],['\u0434','\u0430']])assert.notDeepEqual(g[a],g[b]);
});
