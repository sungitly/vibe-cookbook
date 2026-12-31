// Run from the Cookbook root. No dependencies beyond Node.
import {readFileSync, writeFileSync, existsSync, mkdirSync, realpathSync} from 'node:fs';
import {resolve, join, dirname, relative} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const [mode, target, ...extra] = process.argv.slice(2);
assert(['check','sync','export'].includes(mode) && !extra.length && (mode==='check'||target),
  'node .agents/skills/vibe-publish/scripts/sync.mjs check [FDE_ROOT] | sync FDE_ROOT | export FDE_ROOT');
const book = process.cwd(), site = target && realpathSync(target);
const read = file => readFileSync(file,'utf8');
const tips = JSON.parse(read('catalog.json'));
const seen = new Set(), files = new Map(), pages = new Map();
const live = 'https://playbook.fdeweekly.com/cookbook/';
let prev = 0;
for(const r of tips){
  for(const k of ['slug','title','tag','desc','count','keywords','id']){
    assert(typeof r[k]==='string' && r[k].trim() && !/[<>\r\n|`\[\]]/.test(r[k]), 'Invalid '+k);
  }
  assert(/^\d{3,}$/.test(r.id) && +r.id>prev && r.id===String(+r.id).padStart(3,'0'),'Invalid ID '+r.id);
  prev=+r.id;
  assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.slug) && !seen.has(r.slug),'Invalid or duplicate slug '+r.slug);
  seen.add(r.slug);
  const dir = 'skills/'+r.slug+'/';
  function source(file){
    const p=resolve(dir,file);
    assert.equal(realpathSync(p),p);
    return read(p);
  }
  const doc=source('README.md'), skill=source('SKILL.md'), html=source('index.html');
  assert(doc.includes(r.title)&&doc.includes(live+r.slug+'/')&&doc.includes('SKILL.md'),dir+'README.md');
  assert(doc.includes('.agents/'+dir+'SKILL.md') && !doc.includes('.agents/SKILL.md'),dir+' install path');
  for(const m of doc.matchAll(/raw\.githubusercontent\.com\/sungitly\/vibe-cookbook\/main\/(\S+)/g))assert.equal(m[1],dir+'SKILL.md');
  assert(skill.startsWith('---\n') && skill.split('\n---')[0].split('\n').includes('name: '+r.slug) && /^description: .+/m.test(skill),dir+'SKILL.md');
  assert(html.includes(r.title)&&html.includes('/#cookbook')&&html.includes('</html>'),dir+'index.html');
  for(const text of [html,doc,skill]) assert(!/\/Users\/|file:\/\/|\/private\/var\/|\/home\/[a-z]+\/|localhost:\d+/.test(text),'Local reference in '+dir);
  pages.set('cookbook/'+r.slug+'/index.html',html);
  if(!['unslop-ui','interaction-motion'].includes(r.slug)){
    const art=source('cover.svg');
    assert(/<svg\b/.test(art)&&!/<script|foreignObject|on\w+\s*=|(?:href|src)\s*=\s*["'](?!#)|@import|url\(\s*[^#]/i.test(art),'Use a static standalone SVG');
    pages.set('cookbook/'+r.slug+'/cover.svg',art);
  }
}
assert(tips.length);
const rows=tips.map(r=>`| ${r.id} | [${r.title}](skills/${r.slug}/) | [${r.count}](${live}${r.slug}/) | [SKILL.md](skills/${r.slug}/SKILL.md) |`);
files.set(join(book,'README.md'),[
  '# Vibe Cookbook','','写给用 AI 做产品的人。每篇解决一个开发问题，附可试用的示例、提示词和项目规则。','',
  '**[打开 Playbook 交互专栏 →](https://playbook.fdeweekly.com/#cookbook)**','',
  '## 目录','','| 编号 | 实践指南 | 在线体验 | 项目规则 |','| --- | --- | --- | --- |',...rows,'',
  '## 怎么用','','- **想先看效果**　打开在线示例，试完再复制提示词。',
  '- **想在项目里长期用**　点进实践指南，按文中的步骤安装对应 Skill。','',

  '---','','维护者入口 · [收录新 Tip](.agents/skills/vibe-publish/SKILL.md)',''
].join('\n'));
if(site){
  assert(existsSync(join(site,'scripts/export-playbook-github.mjs')), 'Expected Playbook maintenance workspace');
  const js=join(site,'playbook/workbench.js'), list=join(site,'scripts/playbook-site-files.mjs');
  const marker=/const recipes = \[[\s\S]*?\];\n(?=function recipeArt\()/;
  const src=read(js), manifest=read(list);
  assert(marker.test(src)&&src.includes('cookbook: cookbookPage')&&read(join(site,'playbook/index.html')).includes('href="#cookbook"'),'Reconcile the Cookbook navigation from published main before syncing');
  assert(manifest.includes('...chartPlates,') && manifest.includes("'index.html'"));
  const paths=[...pages.keys()];
  for(const m of manifest.matchAll(/'((?:cookbook\/)[^']+)'/g))assert(pages.has(m[1]),'Refusing to drop '+m[1]);
  const runtime=tips.map(({id,slug,title,tag,count,desc,keywords})=>({id,slug,title,tag,count,desc,keywords}));
  let next=src.replace(marker,()=> 'const recipes = '+JSON.stringify(runtime,null,2)+';\n');
  if(!next.includes('function recipeArt(i,slug)')){
    assert(next.includes('function recipeArt(i){')&&next.includes('${recipeArt(i)}'));
    next=next.replace('function recipeArt(i){',`function recipeArt(i,slug){
  if(slug!=='unslop-ui' && slug!=='interaction-motion') return '<img class="cb-art" style="width:100%;object-fit:cover" src="cookbook/'+slug+'/cover.svg" alt="">';`)
      .replace('if(i===0) return `<div class="cb-art comparison"', 'if(slug==="unslop-ui") return `<div class="cb-art comparison"')
      .replace('${recipeArt(i)}','${recipeArt(i,r.slug)}').replace("${String(i+1).padStart(3,'0')}","${r.id}");
  }
  assert(next.includes('${r.id}')&&next.includes('recipeArt(i,r.slug)'));
  files.set(js,next);
  files.set(list,manifest.replace(/'cookbook\/[^']+',\s*/g,'').replace('...chartPlates,','...chartPlates, '+paths.map(p=>"'"+p+"',").join(' ')));
  for(const [name,text] of pages)files.set(join(site,'playbook',name),text);
}
const changes=[];
for(const [p,text] of files){
  if(existsSync(p)&&read(p)===text)continue;
  let parent=p;
  while(!existsSync(parent))parent=dirname(parent);
  assert.equal(realpathSync(parent),parent);
  changes.push([p,text]);
}
for(const [p,text] of changes){
  console.log(relative(book,p));
  if(mode!=='check'){mkdirSync(dirname(p),{recursive:true});writeFileSync(p,text)}
}
if(mode==='check'&&changes.length)throw Error('Generated files are stale');
if(mode==='export'){
  const run=(script,...args)=>execFileSync(process.execPath,['scripts/'+script+'.mjs',...args],{cwd:site,stdio:'inherit'});
  run('playbook-content','validate');
  run('export-playbook-github');
  for(const [name,text] of pages)assert.equal(read(join(site,'dist/github/playbook',name)),text,name);
  execFileSync('git',['-C',join(site,'dist/github'),'diff','--cached','--check'],{stdio:'inherit'});
}
console.log(tips.length+' tips · '+changes.length+' changed · next '+String(prev+1).padStart(3,'0'));
