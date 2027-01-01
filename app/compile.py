import base64,hashlib,html,json,re,pathlib,zipfile
P=pathlib.Path
def read(f):return json.loads(P('baseline/'+f+'.json').read_text())
s=read('sources')['sources'];b={x['id']:x for x in read('evidence')}
w=read('writing-rules')['entries'];t=read('word-choice')['entries'];o=read('organization')
def add(n,j,bad,good,scope):
 r=s[n-1];anchor=r['blocks'][j-1];assert b[anchor]['source']==r['id']
 t.append(dict(id=f'MSWSG-WORD-{len(t)+1:04}',title=good,scope=scope,sources=[r['id']],guidance=f'Use “{good}” {scope}.',exception='Keep official names, literal labels, historical quotations and identifiers unchanged.',tests=dict(flag=bad,accept=good),severity='Minor',method='Hybrid',autofix=False,status='Source matched',authority='Microsoft',anchor=anchor,page=b[anchor]['page'],reference=r['url']))
for i,j,a,c in [(260,1,'ebook','e-book'),(567,1,'off-line','offline'),(575,1,'on-line','online'),(658,1,'read only','read-only'),(659,1,'read-write','read/write'),(878,1,'write only','write-only'),(850,2,'World Wide Web','web')]:
 add(i,j,a,c,'in the relevant computing sense')
for a,c in zip(['synch','synchs','synched','synching'],['sync','syncs','synced','syncing']):add(766,4,a,c,'when abbreviating synchronize')
for j in [6,8,10]:
 for word in b['P0913-%03d'%j]['text'].split() if j!=10 else re.findall(r'web \w+',b['P0913-010']['text']):
  add(850,j,word.replace('web','web ') if j==6 else word.replace('-',' ') if j==8 else word.replace(' ',''),word,'in ordinary web terminology')
for i,j,a,c,scope in [(178,1,'command line tool','command-line tool','when command-line modifies tool'),(178,1,'command line parameter','command-line parameter','when command-line modifies parameter'),(660,2,'in real-time','in real time','when describing when something happens, without a following noun'),(660,2,'real time monitoring','real-time monitoring','when real-time modifies monitoring'),(786,1,'time out error','timeout error','when timeout modifies error'),(786,1,'will timeout','will time out','when time out is a verb phrase')]:add(i,j,a,c,scope)
for x in o['entries']:
 x['reference']=x.get('url') or s[int(x['related'][0][-4:])-1]['url']
w.append(dict(id='MSWSG-RULE-0072',title='Product name capitalization',scope='Known product names in prose',guidance='Use the established spelling and capitalization of a product name.',exception='Keep exact labels, filenames and code. Check the product edition.',severity='Minor',method='Hybrid',autofix=False,status='Source matched',authority='Microsoft',sources=['SRC-0900'],anchor='P0977-001',page=977,reference=s[899]['url'],tests=dict(flag='Concierto migrate',accept='Concierto Migrate')))
g=read('google-words')['entries']+read('google-rules')['entries'];a=read('openapi-rules')['entries']+read('api-style-rules')['entries'];d=read('structure-rules')['entries']
data=dict(rules={x['id']:x for x in w+t+o['entries']+g+a+d},cloud=o['cloud_terms'],new=t[129:]+w[-1:])
P('inventory.json').write_text(json.dumps(data,ensure_ascii=False))
print(len(w),len(t),len(o['entries']),len(data['new']),len(g),len(a),len(d))
js=lambda x:json.dumps(x,ensure_ascii=False).replace('</','<\\/')
# The user guide: one page per Markdown file in guide/, in file-name order. The number prefix sets the order and is
# left out of the page address, so 02-review-a-document.md opens at #help/review-a-document.
def guide_pages():
    pages=[]
    for f in sorted(P('guide').glob('*.md')):
        text=f.read_text();first=text.split('\n',1)[0]
        assert first.startswith('# '),f'{f} must start with a level-1 heading'
        pages.append(dict(slug=re.sub(r'^\d+-','',f.stem),title=first[2:].strip(),markdown=text))
    return pages
# The release version shown in Help. Change it together with the top release in CHANGELOG.md.
VERSION='2.4.0'
def render(inventory,site=False):
    template=P('ui.html').read_text()
    licenses=(P('SAX-LICENSE.md').read_text()+'\n'+P('MARKED-LICENSE.md').read_text()).replace('--','—')
    engine='\n;'.join(P(name).read_text() for name in ('sax.js','marked.js','zip.js','docx.js','formats.js','extended.js','google-topics.js','google.js','engine.js','yaml.js','openapi-spec.js','openapi-add.js','openapi-check.js','openapi-style.js','openapi.js'))
    engine=engine.replace('<script>','script tag').replace('this.sax = {}','globalThis.sax = {}')
    replacements={
        'APP_VERSION':VERSION,
        'STYLES_CODE':P('ui.css').read_text(),
        'WORKSPACE_UI_CODE':P('workspace-ui.js').read_text(),
        'MARKDOWN_EDIT_UI_CODE':P('markdown-edit-ui.js').read_text(),
        'COMPOSE_UI_CODE':P('compose-ui.js').read_text(),
        'API_UI_CODE':P('api-ui.js').read_text(),
        'API_SAMPLE_TEXT':js(P('api-sample.yaml').read_text()),
        'DEVICE_UI_CODE':P('device-ui.js').read_text(),
        # Only the online build links its web app manifest; the standalone file stays one self-contained page.
        'SITE_HEAD':SITE_HEAD if site else '',
        'SAMPLE_TEXT':js(P('sample.md').read_text()),
        'INVENTORY':js(inventory),
        'ENGINE_CODE':engine,
        'PROFILES_CODE':P('profiles.js').read_text(),
        'PROFILES_UI_CODE':P('profiles-ui.js').read_text(),
        'CONTEXT_CODE':P('context.js').read_text(),
        'EDITORIAL_CODE':P('editorial.js').read_text(),
        'EDITORIAL_UI_CODE':P('editorial-ui.js').read_text(),
        'CHANGES_CODE':P('changes.js').read_text(),
        'PREVIEW_CODE':P('preview.js').read_text(),
        'MARKDOWN_EDIT_CODE':P('markdown-edit.js').read_text(),
        'COMPOSE_CODE':P('compose.js').read_text(),
        'DRAFTS_CODE':P('drafts.js').read_text(),
        'STRUCTURE_CODE':P('structure.js').read_text(),
        'STRUCTURE_UI_CODE':P('structure-ui.js').read_text(),
        'COMPARE_CODE':P('compare.js').read_text(),
        'COMPARE_UI_CODE':P('compare-ui.js').read_text(),
        'RULES_UI_CODE':P('rule-limits.js').read_text()+'\n'+P('rules-ui.js').read_text(),
        'QUIZ_UI_CODE':P('quiz.js').read_text()+'\n'+P('quiz-document.js').read_text()+'\n'+P('quiz-ui.js').read_text(),
        'WORD_EXPORT_CODE':P('word-export.js').read_text(),
        'WORD_UI_CODE':P('word-ui.js').read_text(),
        'WRITER_UI_CODE':P('writer-ui.js').read_text(),
        'AI_UI_CODE':P('ai-ui.js').read_text(),
        'DASHBOARD_CODE':P('dashboard.js').read_text(),
        'HELP_PAGES':js(guide_pages()),
        'HELP_UI_CODE':P('help-ui.js').read_text(),
        'TOUR_UI_CODE':P('tour-ui.js').read_text(),
    }
    # Substitute template tokens once, without interpreting inserted source as tokens.
    template=re.sub('|'.join(replacements),lambda m:replacements[m[0]],template)
    return pin_script(template.replace('<script>','<!-- Bundled parser licenses\n'+licenses+'\n-->\n<script>'))

def pin_script(page):
    # Allow only the page's own script, by its hash. Injected markup can then never run code, even an inline event handler.
    scripts=re.findall(r'<script\b[^>]*>(.*?)</script\b[^>]*>',page,re.S|re.I)
    assert len(scripts)==1 and len(re.findall(r'<script\b',page,re.I))==1,'The page must contain exactly one inline script.'
    digest=base64.b64encode(hashlib.sha256(scripts[0].encode()).digest()).decode()
    assert page.count("script-src 'unsafe-inline'")==1
    return page.replace("script-src 'unsafe-inline'","script-src 'sha256-"+digest+"'",1)

SITE_HEAD='<link rel=manifest href=manifest.webmanifest><link rel=icon href=icon.svg type="image/svg+xml"><link rel=apple-touch-icon href=icon-192.png><meta name=theme-color content="#102c43">'

# One stable standalone release contains the full catalog and all rules.
P('docstylelens.html').write_text(render(data))
with zipfile.ZipFile('docstylelens.zip','w',compression=zipfile.ZIP_DEFLATED) as archive:
    for name in ('docstylelens.html','SAX-LICENSE.md','MARKED-LICENSE.md'):
        entry=zipfile.ZipInfo(name,date_time=(1980,1,1,0,0,0))
        entry.compress_type=zipfile.ZIP_DEFLATED
        entry.external_attr=0o100644 << 16
        archive.writestr(entry,P(name).read_bytes())

# The online build: the same page plus a manifest, icons, and a service worker so the browser can install it and open it
# without a network connection. GitHub Pages publishes this folder. Every file is reproducible from the sources.
import hashlib
# The app icons are drawn by brand/make_logo.py, which also renders the PNGs. The build only copies them.
brand=lambda name:P('brand/'+name).read_bytes()
site=P('site'); site.mkdir(exist_ok=True)
page=render(data,site=True)
manifest=dict(name='Doc Style Lens',short_name='Doc Style Lens',description='Review technical documentation against the Microsoft and Google style guides and your team conventions, and check OpenAPI files. Reviews run in your browser.',
    id='./',start_url='./',scope='./',display='standalone',background_color='#f5f7fa',theme_color='#102c43',
    icons=[dict(src='icon.svg',sizes='any',type='image/svg+xml'),dict(src='icon-192.png',sizes='192x192',type='image/png'),dict(src='icon-512.png',sizes='512x512',type='image/png'),dict(src='icon-maskable-512.png',sizes='512x512',type='image/png',purpose='maskable')])
files={'index.html':page.encode(),'manifest.webmanifest':(json.dumps(manifest,indent=1,ensure_ascii=False)+'\n').encode(),'icon.svg':brand('icon.svg'),
    'icon-192.png':brand('icon-192.png'),'icon-512.png':brand('icon-512.png'),'icon-maskable-512.png':brand('icon-maskable-512.png'),'SAX-LICENSE.md':P('SAX-LICENSE.md').read_bytes(),'MARKED-LICENSE.md':P('MARKED-LICENSE.md').read_bytes()}
# The cache name changes with every release, so an installed app picks up a new version the next time it is online.
version=hashlib.sha256(b''.join(files[k] for k in sorted(files))).hexdigest()[:12]
files['sw.js']=P('sw.js').read_text().replace('CACHE_VERSION',version).replace('CACHE_FILES',json.dumps(['./']+sorted(files))).encode()
for name,body in files.items():(site/name).write_bytes(body)
for old in site.iterdir():
    if old.name not in files:old.unlink()
