import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import vm from 'node:vm';
import '../build.mjs';

const read = path => readFileSync(new URL('../'+path, import.meta.url), 'utf8');
const html = read('dist/index.html');
test('production artifact contains only the working dashboard assets',()=>{
  const out = JSON.parse(read('vercel.json')).outputDirectory;
  assert.equal(out,'dist');
  assert.deepEqual(readdirSync(new URL('../dist/',import.meta.url)).sort(),['app.js','index.html','styles.css']);
  for (const name of ['index.html','styles.css','app.js']) assert.equal(read('dist/'+name),read(name));
  assert.match(html, /id="switch"/);
  assert.match(html, /type="module" src="\.\/app.js"/);
  assert.match(html, /href="\.\/styles.css"/);
});
test('analytics initializes once and works with delayed script loading',()=>{
  assert.equal(html.split('src="/_vercel/insights/script.js"').length,2);
  assert.match(html, /<script defer src="\/_vercel\/insights\/script.js"><\/script>/);
  const code = html.match(/<script>([\s\S]+?)<\/script>/)[1];
  const window = {};
  vm.runInNewContext(code,{window});
  window.va('event',{name:'synthetic'});
  assert.equal(window.vaq[0][1].name,'synthetic');
  const active = window.va;
  vm.runInNewContext(code,{window});
  assert.equal(window.va,active);
});
test('all eight onboarding steps, nine dashboard tiles and return work without analytics',async()=>{
  class Element {
    children=[]; style={setProperty() {}};
    append(...items){this.children.push(...items)}
    replaceChildren(){this.children=[]}
    setAttribute(name,value){this[name]=value}
    constructor(tag){this.tag=tag}
    all(){return [this,...this.children.flatMap(child=>child.all())]}
  }
  const app=new Element('main'),toggle=new Element('button');
  globalThis.document={querySelector:s=>({'#app':app,'#switch':toggle})[s],createElement:tag=>new Element(tag)};
  try{
    const {engines}=await import('../dist/app.js');
    const get=tag=>app.all().filter(e=>e.tag===tag);
    for(let i=0;i<8;i++){
      assert.equal(get('h2')[0].textContent,engines[i].name);
      for(const field of get('input')){field.value='synthetic';field.oninput()}
      const form=get('form')[0];
      assert.ok(!form.children.at(-1).disabled);
      await form.onsubmit({preventDefault(){}});
    }
    assert.equal(get('h1')[0].textContent,'synthetic');
    const tiles=()=>get('button').filter(b=>b.className?.startsWith('tile '));
    assert.equal(tiles().length,9);
    tiles()[7].onclick();
    assert.equal(get('h2')[0].textContent,'Codex Studio');
    toggle.onclick();
    assert.equal(get('h2')[0].textContent,'Launch Universe');
  } finally {delete globalThis.document}
});
