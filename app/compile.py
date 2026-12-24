import html,json,re,pathlib,zipfile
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
data=dict(rules={x['id']:x for x in w+t+o['entries']},cloud=o['cloud_terms'],new=t[129:]+w[-1:])
P('inventory.json').write_text(json.dumps(data,ensure_ascii=False))
print(len(w),len(t),len(o['entries']),len(data['new']))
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
VERSION='1.0.0'
def render(inventory,site=False):
    template=P('ui.html').read_text()
    licenses=(P('SAX-LICENSE.md').read_text()+'\n'+P('MARKED-LICENSE.md').read_text()).replace('--','—')
    engine='\n;'.join(P(name).read_text() for name in ('sax.js','marked.js','docx.js','formats.js','extended.js','engine.js'))
    engine=engine.replace('<script>','script tag').replace('this.sax = {}','globalThis.sax = {}')
    replacements={
        'APP_VERSION':VERSION,
        'STYLES_CODE':P('ui.css').read_text(),
        'WORKSPACE_UI_CODE':P('workspace-ui.js').read_text(),
        'MARKDOWN_EDIT_UI_CODE':P('markdown-edit-ui.js').read_text(),
        'COMPOSE_UI_CODE':P('compose-ui.js').read_text(),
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
        'COMPARE_CODE':P('compare.js').read_text(),
        'COMPARE_UI_CODE':P('compare-ui.js').read_text(),
        'RULES_UI_CODE':P('rule-limits.js').read_text()+'\n'+P('rules-ui.js').read_text(),
        'WORD_EXPORT_CODE':P('zip.js').read_text()+'\n'+P('word-export.js').read_text(),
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
    return template.replace('<script>','<!-- Bundled parser licenses\n'+licenses+'\n-->\n<script>')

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
import hashlib,struct,zlib
def png(size,maskable=False):
    """Draws the app icon: a magnifier on a teal tile. Pixel coverage is computed analytically, so output is stable."""
    import math
    rows=[]
    pad=0 if maskable else size*0.06; radius=0 if maskable else size*0.22
    cx=cy=size*0.45; ring=size*(0.20 if maskable else 0.22); stroke=size*(0.065 if maskable else 0.075)
    hx0,hy0=cx+ring*0.72,cy+ring*0.72; hx1,hy1=size*(0.70 if maskable else 0.76),size*(0.70 if maskable else 0.76)
    tile=(8,124,112); white=(255,255,255)
    def tile_d(x,y):
        qx=abs(x-size/2)-(size/2-pad-radius); qy=abs(y-size/2)-(size/2-pad-radius)
        return math.hypot(max(qx,0),max(qy,0))+min(max(qx,qy),0)-radius
    def seg_d(x,y):
        dx,dy=hx1-hx0,hy1-hy0; t=max(0,min(1,((x-hx0)*dx+(y-hy0)*dy)/(dx*dx+dy*dy)))
        return math.hypot(x-hx0-t*dx,y-hy0-t*dy)-stroke/2
    for j in range(size):
        row=bytearray([0])
        for i in range(size):
            x,y=i+0.5,j+0.5
            a=max(0.0,min(1.0,0.5-tile_d(x,y)))
            g=max(0.0,min(1.0,0.5-min(abs(math.hypot(x-cx,y-cy)-ring)-stroke/2,seg_d(x,y))))
            px=[round(tile[k]*(1-g)+white[k]*g) for k in range(3)]
            row+=bytes(px+[round(255*a)])
        rows.append(bytes(row))
    chunk=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows),9))+chunk(b'IEND',b'')
site=P('site'); site.mkdir(exist_ok=True)
page=render(data,site=True)
icon_svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="1.4" y="1.4" width="21.2" height="21.2" rx="5.3" fill="#087c70"/><g fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="5.3"/><path d="M14.6 14.6l3.6 3.6"/></g></svg>\n'
manifest=dict(name='Doc Style Lens',short_name='Doc Style Lens',description='Review technical documentation against the Microsoft Writing Style Guide and your team conventions. Reviews run in your browser.',
    id='./',start_url='./',scope='./',display='standalone',background_color='#f5f7fa',theme_color='#102c43',
    icons=[dict(src='icon.svg',sizes='any',type='image/svg+xml'),dict(src='icon-192.png',sizes='192x192',type='image/png'),dict(src='icon-512.png',sizes='512x512',type='image/png'),dict(src='icon-maskable-512.png',sizes='512x512',type='image/png',purpose='maskable')])
files={'index.html':page.encode(),'manifest.webmanifest':(json.dumps(manifest,indent=1,ensure_ascii=False)+'\n').encode(),'icon.svg':icon_svg.encode(),
    'icon-192.png':png(192),'icon-512.png':png(512),'icon-maskable-512.png':png(512,True),'SAX-LICENSE.md':P('SAX-LICENSE.md').read_bytes(),'MARKED-LICENSE.md':P('MARKED-LICENSE.md').read_bytes()}
# The cache name changes with every release, so an installed app picks up a new version the next time it is online.
version=hashlib.sha256(b''.join(files[k] for k in sorted(files))).hexdigest()[:12]
files['sw.js']=P('sw.js').read_text().replace('CACHE_VERSION',version).replace('CACHE_FILES',json.dumps(['./']+sorted(files))).encode()
for name,body in files.items():(site/name).write_bytes(body)
for old in site.iterdir():
    if old.name not in files:old.unlink()
