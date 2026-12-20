'use strict';
// Markdown preview: formatting, untrusted-content handling, and limits.
const assert=require('node:assert/strict'),fs=require('node:fs'),Preview=require('./preview');
const html=text=>Preview.render(text);
let n=0;const check=(name,fn)=>{fn();n++};

// Positive: common Markdown renders as formatted HTML.
check('headings and emphasis',()=>{const out=html('# Title\n\n## Part\n\nSome **bold**, *italic*, and `code`.');assert.match(out,/<h1>Title<\/h1>/);assert.match(out,/<h2>Part<\/h2>/);assert.match(out,/<strong>bold<\/strong>/);assert.match(out,/<em>italic<\/em>/);assert.match(out,/<code>code<\/code>/)});
check('lists and tasks',()=>{const out=html('1. One\n2. Two\n\n- [x] Done\n- [ ] Open');assert.match(out,/<ol>/);assert.match(out,/<input checked="" disabled="" type="checkbox">/);assert.equal((out.match(/type="checkbox"/g)||[]).length,2)});
check('pipe table with alignment',()=>{const out=html('| Status | Action |\n|:--|--:|\n| Ready | Start |');assert.match(out,/<table>/);assert.match(out,/<th align="left">Status<\/th>/);assert.match(out,/<td align="right">Start<\/td>/)});
check('fenced code stays literal',()=>{const out=html('```sh\necho "<b>x</b>"\n```');assert.match(out,/<pre><code class="language-sh">echo &quot;&lt;b&gt;x&lt;\/b&gt;&quot;/)});
check('blockquote and rule',()=>{const out=html('> Note\n\n---\n\nAfter');assert.match(out,/<blockquote>/);assert.match(out,/<hr>/)});
check('front matter shown as data',()=>{const out=html('---\ntitle: Guide\n---\n# Body');assert.match(out,/preview-front-matter/);assert.match(out,/title: Guide/);assert.match(out,/<h1>Body<\/h1>/);assert(!out.includes('<hr>'))});
check('web and mail links open safely',()=>{const out=html('[Guide](https://learn.microsoft.com/style-guide) [Mail](mailto:docs@example.com)');assert.match(out,/<a href="https:\/\/learn.microsoft.com\/style-guide" target="_blank" rel="noopener noreferrer">Guide<\/a>/);assert.match(out,/<a href="mailto:docs@example.com"/)});
check('sample document',()=>{const out=html(fs.readFileSync('sample.md','utf8'));assert.match(out,/<h1>Configure a multi-cloud migration.<\/h1>/);assert.match(out,/<strong>Save<\/strong>/);assert.match(out,/<table>/);assert.match(out,/<code>SAAS<\/code>/)});

// Negative: source content is never executed, and remote resources are never requested.
check('script block',()=>{const out=html('<script>alert(1)</script>');assert(!/<script/i.test(out));assert.match(out,/&lt;script&gt;alert\(1\)&lt;\/script&gt;/)});
check('event handler attributes',()=>{const out=html('Text <img src=x onerror=alert(1)> <b onclick="x()">b</b>');assert(!/<img/i.test(out));assert(!/<b /.test(out));assert.match(out,/&lt;img src=x onerror=alert\(1\)&gt;/)});
check('dangerous link schemes',()=>{for(const href of ['javascript:alert(1)','JaVaScRiPt:alert(1)','data:text/html,<script>x</script>','vbscript:x','file:///etc/passwd']){const out=html('[x]('+href+')');assert(!/<a /.test(out),href);assert.match(out,/class="preview-link"/)}});
check('remote images',()=>{const out=html('![Diagram](https://example.com/a.png) ![Track](//example.com/p.gif) ![Rel](images/a.png)');assert(!/<img/i.test(out));assert.equal((out.match(/class="preview-image"/g)||[]).length,3);assert.match(out,/Image: Diagram/)});
check('MDX components and expressions',()=>{const out=html('import X from "./x"\n\n<Callout type="warning">Careful</Callout>\n\n{props.value}');assert(!/<Callout/.test(out));assert.match(out,/&lt;Callout type=&quot;warning&quot;&gt;/);assert.match(out,/\{props.value\}/)});
check('iframe, style, and form markup',()=>{const out=html('<iframe src="https://x"></iframe>\n\n<style>body{}</style>\n\n<form action="https://x"><input name=a></form>');assert(!/<(iframe|style|form)/i.test(out))});
check('link titles and labels are escaped',()=>{const out=html('[a"><b>](https://x.example "t\\"><script>")');assert(!/<script/i.test(out));assert(!/"><b>/.test(out))});

// Exceptions: local data images, relative links, plain text, and empty input.
check('local data image allowed',()=>{const out=html('![Dot](data:image/png;base64,iVBORw0KGgo=)');assert.match(out,/<img src="data:image\/png;base64,iVBORw0KGgo=" alt="Dot">/)});
check('non-image data URI refused',()=>{const out=html('![x](data:image/svg+xml;base64,PHN2Zz4=)');assert(!/<img/i.test(out))});
check('relative and anchor links stay inert',()=>{const out=html('[Next](./next.md) [Top](#top)');assert(!/<a /.test(out));assert.match(out,/title="Link not opened in preview: .\/next.md"/);assert.match(out,/title="Link not opened in preview: #top"/)});
check('plain text keeps characters',()=>{const out=Preview.render('# not a heading\n<b>x</b>',{format:'TXT'});assert.equal(out,'<pre class="preview-text"># not a heading\n&lt;b&gt;x&lt;/b&gt;</pre>')});
check('empty input',()=>{assert.match(html('  \n '),/Nothing to preview/)});
check('Windows line endings',()=>{assert.match(html('# A\r\n\r\nB'),/<h1>A<\/h1>\n<p>B<\/p>/)});
check('sanitize is a no-op without DOMParser',()=>{assert.equal(Preview.sanitize('<p>x</p>'),'<p>x</p>')});
console.log(n+' Markdown preview formatting, untrusted-content, and exception scenarios passed');
