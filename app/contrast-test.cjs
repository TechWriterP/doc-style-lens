// Text color contrast for the light and dark themes (WCAG 2.1 SC 1.4.3, at least 4.5:1 for normal text).
// Reads the color tokens from ui.css and checks each text color against the backgrounds it is drawn on.
const assert=require('node:assert/strict'),fs=require('node:fs');
const css=fs.readFileSync(require('node:path').join(__dirname,'ui.css'),'utf8');
function tokens(selector){
 const out={};let start=css.indexOf(selector);assert(start>=0,'missing '+selector);
 // Later blocks with the same selector add colors, such as the style guide labels.
 for(;start>=0;start=css.indexOf(selector,start+1))for(const m of css.slice(css.indexOf('{',start)+1,css.indexOf('}',start)).matchAll(/--([a-z0-9-]+):#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)){const h=m[2].toLowerCase();out[m[1]]='#'+(h.length===3?[...h].map(c=>c+c).join(''):h)}
 return out;
}
const light=tokens(':root{'),dark={...light,...tokens(':root[data-theme=dark]{')};
// The automatic dark theme (system setting) and the chosen dark theme must use the same colors.
assert.deepEqual(tokens(':root:not([data-theme=light]){'),tokens(':root[data-theme=dark]{'));
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
// [text, backgrounds] pairs that appear in the interface.
const surfaces=['card','raised','canvas'];
const pairs=[
 ['ink',surfaces],['muted',surfaces],['faint',surfaces],['teal',[...surfaces,'teal-soft']],
 ['minor',['card','minor-bg']],['major',['card','major-bg']],['suggestion',['card','suggestion-bg']],
 ['ins',['ins-bg','card']],['del',['del-bg','card']],['ms-ink',['ms-bg']],['team-ink',['team-bg']],['google-ink',['google-bg']],['openapi-ink',['openapi-bg']],['typed',['typed-bg']],
 ['teal-ink',['teal']],['toast-link',['ink']],['card',['ink']]
];
let count=0;const failures=[];
for(const [name,theme] of [['light',light],['dark',dark]])for(const [text,backs] of pairs)for(const back of backs){
 assert(theme[text]&&theme[back],name+': token --'+(theme[text]?back:text)+' is missing');
 const r=ratio(theme[text],theme[back]);count++;
 if(r<4.5)failures.push(name+': --'+text+' '+theme[text]+' on --'+back+' '+theme[back]+' is '+r.toFixed(2)+':1');
}
assert.deepEqual(failures,[],'Text contrast below 4.5:1');
// Negative check: the previous light values fail, so the test can detect a regression.
assert(ratio('#087c70','#e3f3f0')<4.5&&ratio('#8a97a8','#ffffff')<4.5&&ratio('#a86a12','#fff6dc')<4.5);
assert(ratio('#7ee0cf','#e3eaf2')<4.5&&ratio('#6f8297','#172c40')<4.5);
console.log(count+' text color pairs meet 4.5:1 in the light and dark themes');
