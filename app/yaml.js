"use strict";
// Reads YAML and JSON, and keeps the exact position of every key and value, so that a finding can point into the file and a
// change can be made in place. It covers what API descriptions use: block and flow collections, every scalar style, comments,
// anchors, aliases, and tags. Anything else stops with a line number instead of a guess. Text is data: tags and aliases never
// create objects or run anything, and an alias isn't expanded.
const SourceYaml=(()=>{
 const MAX_DEPTH=200,ESCAPES={'0':'\0',a:'\x07',b:'\b',t:'\t','\t':'\t',n:'\n',v:'\v',f:'\f',r:'\r',e:'\x1b',' ':' ','"':'"','/':'/','\\':'\\',N:'\x85',_:'\xa0',L:'\u2028',P:'\u2029'};
 function parse(s){
  let i=s.charCodeAt(0)===0xfeff?1:0,depth=0;
  const lineOf=at=>s.slice(0,at).split('\n').length,fail=(message,at=i)=>{throw Error('Line '+lineOf(at)+': '+message)};
  const lineStart=at=>s.lastIndexOf('\n',at-1)+1,column=at=>at-lineStart(at),eol=at=>{const n=s.indexOf('\n',at);return n<0?s.length:n};
  const space=c=>c===' '||c==='\t',ends=c=>c===undefined||c==='\n'||space(c);
  const marker=at=>column(at)===0&&/^(?:---|\.\.\.)(?=\s|$)/.test(s.slice(at,at+4));
  // Moves past spaces, comments, and blank lines. A tab can't indent block content.
  function gap(flow=false){
   for(;;){
    const from=i;while(space(s[i]))i++;
    if(s[i]==='#'&&(i===0||/\s/.test(s[i-1])))i=eol(i);
    if(s[i]==='\n'){i++;continue}
    if(!flow&&i<s.length&&s.slice(lineStart(i),i).includes('\t')&&!s.slice(lineStart(i),i).trim())fail('A tab is used for indentation. Use spaces.',from);
    return;
   }
  }
  const scalar=(style,start,end,extra)=>({type:'scalar',style,start,end,...extra});
  function quoted(){
   const q=s[i],start=i++;
   for(;i<s.length;i++){
    if(q==='"'&&s[i]==='\\')i++;
    else if(s[i]===q){if(q==="'"&&s[i+1]==="'"){i++;continue}i++;return scalar(q==='"'?'double':'single',start,i)}
   }
   fail('A quotation mark is never closed.',start);
  }
  function plainEnd(flow){
   // The end of a plain value on this line: a comment, a colon that starts a value, or, in a flow collection, punctuation.
   const stop=eol(i);let at=i;
   for(;at<stop;at++){
    const c=s[at];
    if(c==='#'&&at>i&&space(s[at-1]))break;
    if(c===':'&&(ends(s[at+1])||flow&&',[]{}'.includes(s[at+1])))break;
    if(flow&&',[]{}'.includes(c))break;
   }
   let end=at;while(end>i&&space(s[end-1]))end--;
   return {at,end,stop};
  }
  function plain(parent,flow){
   const start=i;if(/[@`%&*!|>]/.test(s[i])||!flow&&/[,\]}]/.test(s[i]))fail('A value can’t start with “'+s[i]+'”. Put the value in quotation marks.');
   let {at,end,stop}=plainEnd(flow);
   if(!flow&&s[at]===':'&&at<stop)fail('A colon and a space aren’t allowed inside this value. Put the value in quotation marks.',at);
   while(at===stop){
    // A more indented line continues the value.
    let next=stop;while(next<s.length){const e=eol(next+1);if(s.slice(next+1,e).trim()){next++;break}next=e;if(e>=s.length)break}
    if(next>=s.length||s[next]==='\n')break;
    let c=next;while(space(s[c]))c++;
    if(c>=s.length||s[c]==='#'||marker(c)||!flow&&column(c)<=parent)break;
    if(flow&&',[]{}'.includes(s[c]))break;
    i=c;const more=plainEnd(flow);
    if(s[more.at]===':'&&more.at<more.stop){if(flow)fail('A key is on more than one line.',c);fail('A colon and a space aren’t allowed inside this value. Put the value in quotation marks, or check the indentation.',more.at)}
    if(more.end===c)break;
    ({at,end,stop}=more);
   }
   i=end;return scalar('plain',start,end);
  }
  function blockScalar(parent){
   const start=i,folded=s[i++]==='>';let chomp='',indent=0;
   while(/[+\-1-9]/.test(s[i]||'')){if(/\d/.test(s[i]))indent=Math.max(parent,0)+Number(s[i]);else chomp=s[i];i++}
   while(space(s[i]))i++;if(s[i]==='#')i=eol(i);
   if(i<s.length&&s[i]!=='\n')fail('Text can’t follow “'+(folded?'>':'|')+'” on the same line.');
   const lines=[];let at=i+1,last=i;
   while(at<=s.length&&i<s.length){
    if(at>=s.length&&s[s.length-1]!=='\n')break;if(at>=s.length)break;
    const e=eol(at),text=s.slice(at,e),lead=text.match(/^ */)[0].length,blank=!text.trim();
    if(!blank){if(!indent){if(lead<=parent)break;indent=lead}if(lead<indent)break}
    lines.push([at+Math.min(indent||lead,lead),e]);if(!blank)last=e;at=e+1;
   }
   while(lines.length&&lines.at(-1)[1]>last)lines.pop();
   i=lines.length?last:i;
   return scalar(folded?'folded':'literal',start,i,{lines,chomp});
  }
  // True when a key starts here: a quoted or plain value on this line, followed by a colon.
  function keyHere(){
   if(s[i]==='"'||s[i]==="'"){const from=i;try{quoted()}catch{i=from;return false}const line=!s.slice(from,i).includes('\n');while(space(s[i]))i++;const ok=line&&s[i]===':'&&ends(s[i+1]);i=from;return ok}
   if('[{|>'.includes(s[i]))return false;
   const {at,stop}=plainEnd(false);return at<stop&&s[at]===':'&&at>i;
  }
  const dash=()=>s[i]==='-'&&ends(s[i+1]);
  const empty=at=>scalar('empty',at,at);
  function properties(){
   const out={};
   for(;;){
    const m=/^(?:&([^\s,[\]{}]+)|!(?:<[^>\s]*>|[^\s,[\]{}]*))(?=\s|$)/.exec(s.slice(i,i+300));
    if(!m)return out;if(m[1])out.anchor=m[1];else out.tag=m[0];i+=m[0].length;while(space(s[i]))i++;
   }
  }
  // A tag and an anchor belong to the value that follows them. Aliases keep only the name of their anchor.
  const anchors=new Map(),keep=(p,n)=>{if(p.tag)n.tag=p.tag;if(p.anchor)anchors.set(p.anchor,n);return n};
  function node(parent,inline=false){const p={};return keep(p,content(parent,inline,p))}
  function content(parent,inline,p){
   if(++depth>MAX_DEPTH)fail('The file is nested too deeply.');
   try{
    while(space(s[i]))i++;
    const begin=i;Object.assign(p,properties());let tagged=i>begin;
    if(i>=s.length||s[i]==='\n'||s[i]==='#'&&/\s/.test(s[i-1]||' ')){
     const at=i;gap();
     if(i>=s.length||marker(i)||column(i)<parent||column(i)===parent&&!(inline&&dash()))return empty(at);
     inline=false;const b=i;Object.assign(p,properties());tagged=i>b;if(tagged&&s[i]==='\n'){gap();tagged=false}
    }
    if(s[i]==='|'||s[i]==='>')return blockScalar(parent);
    if(s[i]==='*'){const start=i++;while(!/[\s,[\]{}]/.test(s[i]||' '))i++;return scalar('alias',start,i)}
    if(s[i]==='?'&&ends(s[i+1]))fail('A key that starts with “?” isn’t supported.');
    if(dash()){if(inline)fail('A list can’t start on the same line as its key.');return sequence(column(i))}
    if(!inline&&!tagged&&keyHere())return mapping(column(i));
    if(s[i]==='{'||s[i]==='[')return flow();
    if(s[i]==='"'||s[i]==="'"){const value=quoted();return value}
    return plain(parent,false);
   }finally{depth--}
  }
  function sequence(c){
   const start=i,items=[];let end=i;
   while(i<s.length&&column(i)===c&&dash()&&!marker(i)){
    i++;const value=node(c);items.push(value);end=value.end;after();
   }
   if(i<s.length&&!marker(i)&&column(i)>c)fail('The indentation doesn’t match the lines before it.');
   return {type:'seq',items,start,end};
  }
  function mapping(c){
   const start=i,items=[];let end=i;
   while(i<s.length&&column(i)===c&&!marker(i)&&!dash()){
    if(s[i]==='?'&&ends(s[i+1]))fail('A key that starts with “?” isn’t supported.');
    if(!keyHere())fail('A key and a colon are expected here.');
    let key;if(s[i]==='"'||s[i]==="'")key=quoted();else{const k=plainEnd(false);key=scalar('plain',i,k.end);i=k.at}
    while(space(s[i]))i++;i++;
    const value=node(c,true);items.push({key,name:text(key),value});end=Math.max(i,value.end);end=value.end;after();
   }
   if(i<s.length&&!marker(i)&&column(i)>c)fail('The indentation doesn’t match the lines before it.');
   return {type:'map',items,start,end};
  }
  // After a value, only a comment can follow on the same line.
  function after(){
   const from=i;while(space(s[i]))i++;
   if(i<s.length&&s[i]!=='\n'&&!(s[i]==='#'&&(i>from||column(i)===0))&&column(i)>0&&s.slice(lineStart(i),i).trim())fail('Unexpected text after a value.');
   gap();
  }
  function flow(){
   if(++depth>MAX_DEPTH)fail('The file is nested too deeply.');
   const start=i,map=s[i++]==='{',close=map?'}':']',items=[];
   const value=()=>{const p={};gap(true);Object.assign(p,properties());gap(true);return keep(p,item())},item=()=>{
    if(s[i]==='{'||s[i]==='[')return flow();if(s[i]==='"'||s[i]==="'")return quoted();
    if(s[i]==='*'){const from=i++;while(!/[\s,[\]{}]/.test(s[i]||' '))i++;return scalar('alias',from,i)}
    if(s[i]===undefined||',]}:'.includes(s[i])&&!(s[i]===':'&&!ends(s[i+1])&&!',[]{}'.includes(s[i+1])))return empty(i);
    return plain(-1,true);
   };
   for(;;){
    gap(true);if(i>=s.length)fail('“'+(map?'{':'[')+'” is never closed.',start);
    if(s[i]===close){i++;break}
    const first=value();gap(true);
    if(s[i]===':'){i++;if(first.type!=='scalar')fail('A key can’t be a list or an object.');const v=value(),pair={key:first,name:text(first),value:v};items.push(map?pair:{type:'map',items:[pair],start:first.start,end:v.end})}
    else if(map)items.push({key:first,name:text(first),value:empty(i)});
    else items.push(first);
    gap(true);if(s[i]===',')i++;else if(s[i]!==close)fail(i>=s.length?'“'+(map?'{':'[')+'” is never closed.':'A comma or “'+close+'” is expected here.',i>=s.length?start:i);
   }
   depth--;return {type:map?'map':'seq',items,start,end:i};
  }
  // The text of a value with a map from each character to its place in the file. Line breaks in the file stay line breaks.
  function mapped(n){
   let out='';const at=[],put=(value,from)=>{for(let k=0;k<value.length;k++)at.push(from);out+=value};
   if(n.type!=='scalar'||n.style==='alias'||n.style==='empty')return {text:'',at:[n.end]};
   if(n.lines){n.lines.forEach(([a,b],k)=>{if(k)put('\n',n.lines[k-1][1]);for(let p=a;p<b;p++)put(s[p],p)});at.push(n.lines.length?n.lines.at(-1)[1]:n.end);return {text:out,at}}
   const q=n.style!=='plain',end=q?n.end-1:n.end;
   for(let p=q?n.start+1:n.start;p<end;p++){
    const c=s[p];
    if(c==='\n'){put('\n',p);while(p+1<end&&space(s[p+1]))p++}
    else if(n.style==='single'&&c==="'"){put("'",p);p++}
    else if(n.style==='double'&&c==='\\'){
     const e=s[p+1],size={x:2,u:4,U:8}[e];
     if(e==='\n'){put('\n',p);p++;while(p+1<end&&space(s[p+1]))p++;continue}
     if(size){const hex=s.slice(p+2,p+2+size),code=parseInt(hex,16);if(!/^[0-9a-f]+$/i.test(hex)||hex.length!==size||code>0x10ffff)fail('An escape sequence isn’t valid.',p);put(size===8?String.fromCodePoint(code):String.fromCharCode(code),p);p+=1+size}
     else{if(!Object.hasOwn(ESCAPES,e))fail('An escape sequence isn’t valid.',p);put(ESCAPES[e],p);p++}
    }else put(c,p);
   }
   at.push(end);return {text:out,at};
  }
  // The value as YAML reads it, except that folded line breaks are kept.
  function text(n){return mapped(n).text}
  gap();while(s[i]==='%'&&column(i)===0){i=eol(i);gap()}
  if(marker(i)&&s.startsWith('---',i)){i+=3}
  let root;const from=i;gap();
  if(i<s.length&&marker(i))fail('The file is empty or has more than one document.');
  i=from===i?i:i;root=node(-1);gap();
  if(i<s.length&&marker(i)&&s.startsWith('...',i)){i+=3;gap()}
  if(i<s.length)fail(marker(i)?'The file has more than one document. Open one API description at a time.':'Unexpected text after the end of the document.');
  // The kind of a value, as YAML 1.2 and JSON read it.
  const kind=n=>n.type==='map'?'object':n.type==='seq'?'array':n.style==='alias'?'alias':/^!!str$|^!$/.test(n.tag)?'string':n.style==='empty'?'null':n.style!=='plain'?'string':/^(?:~|null|Null|NULL)$/.test(text(n))?'null':/^(?:true|True|TRUE|false|False|FALSE)$/.test(text(n))?'boolean':/^(?:[-+]?\d+|0o[0-7]+|0x[\da-fA-F]+)$/.test(text(n))?'integer':/^(?:[-+]?(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][-+]?\d+)?|[-+]?\.(?:inf|Inf|INF)|\.(?:nan|NaN|NAN))$/.test(text(n))?'number':'string';
  // The value that an alias stands for, or the value itself.
  const target=n=>{for(let k=0;k<20&&n?.style==='alias';k++)n=anchors.get(s.slice(n.start+1,n.end));return n?.style==='alias'?undefined:n};
  return {root,mapped,text,lineOf,kind,target};
 }
 const get=(n,name)=>n?.type==='map'?n.items.find(x=>x.name===name)?.value:undefined;
 const pair=(n,name)=>n?.type==='map'?n.items.find(x=>x.name===name):undefined;
 return {parse,get,pair};
})();
if(typeof module!=='undefined')module.exports=SourceYaml;
