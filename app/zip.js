'use strict';
// DOCX package I/O, for import and export. Untouched entries keep their original compressed payloads.
const DOCX_DAMAGED='This Word file is damaged or incomplete. Open it in Word, save a new copy, and try again.';
const CRC_TABLE=Array.from({length:256},(_,x)=>{for(let j=0;j<8;j++)x=(x>>>1)^((x&1)?0xedb88320:0);return x});
// A read outside the file and text that isn't UTF-8 both mean a damaged file.
const docxError=e=>e instanceof RangeError||e instanceof TypeError?Error(DOCX_DAMAGED):e;
class DocxPackage{
 // problem says why a file that can be read can't be written as a Word copy. It's empty for a standard file.
 constructor(input){
  this.bytes=input instanceof Uint8Array?input:new Uint8Array(input);this.entries=new Map();this.cache=new Map();this.budget=24*1024*1024;this.problem='';
  try{this.open()}catch(e){throw docxError(e)}
 }
 open(){
  const b=this.bytes,d=new DataView(b.buffer,b.byteOffset,b.byteLength),u16=p=>d.getUint16(p,true),u32=p=>d.getUint32(p,true);
  if(b.length>33554432)throw Error('The Word file exceeds the 32 MiB input limit.');
  let end=b.length-22;while(end>=0&&end>b.length-65558&&u32(end)!==0x06054b50)end--;
  if(end<0||u32(end)!==0x06054b50)throw Error('Open an unencrypted .docx file saved in Word.');
  const count=u16(end+10),directory=u32(end+16),decoder=new TextDecoder('utf-8',{fatal:true});let pos=directory;
  if(count>4096||u16(end+4)||u16(end+6))throw Error('Unsupported archive layout.');
  let standard=end+22+u16(end+20)===b.length&&u16(end+8)===count&&directory+u32(end+12)===end;
  for(let i=0;i<count;i++){
   if(u32(pos)!==0x02014b50)throw Error('Invalid Word archive directory.');
   const len=u16(pos+28),next=pos+46+len+u16(pos+30)+u16(pos+32),name=decoder.decode(b.subarray(pos+46,pos+46+len));
   if(this.entries.has(name))throw Error('Duplicate Word archive entry.');
   const size=u32(pos+24),packed=u32(pos+20),off=u32(pos+42),method=u16(pos+10),flags=u16(pos+8),local=off+30<=b.length&&u32(off)===0x04034b50,start=local?off+30+u16(off+26)+u16(off+28):0;
   const readable=local&&!(flags&1)&&[0,8].includes(method)&&start+packed<=b.length;
   standard&&=readable&&next<=end&&!!name&&!name.includes('\0')&&!name.startsWith('/')&&!name.split('/').includes('..')&&![size,packed,off].includes(0xffffffff)&&start+packed<=directory&&u16(off+8)===method&&!(u16(off+6)&1)&&u16(off+26)===len&&decoder.decode(b.subarray(off+30,off+30+len))===name;
   this.entries.set(name,{name,size,packed,method,readable,crc:u32(pos+16),time:u16(pos+12),date:u16(pos+14),attr:u32(pos+38),data:b.subarray(start,start+packed)});pos=next;
  }
  const names=[...this.entries.keys()];
  if(!this.entries.has('word/document.xml')||!this.entries.has('[Content_Types].xml')||this.entries.has('word/vbaProject.bin'))throw Error('Use a standard, macro-free .docx document.');
  if(names.some(n=>n.startsWith('_xmlsignatures/')))this.problem='This Word file is digitally signed, and a change would break its signature. To get a Word copy, open an unsigned copy of the file.';
  else if(names.some(n=>/vbaProject\.bin$/i.test(n)))this.problem='This Word file has macros. To get a Word copy, open a macro-free copy of the file.';
  else if(!standard||pos!==end)this.problem='This Word file isn’t stored in the standard way. To get a Word copy, open the file in Word, save a new copy, and then open that copy.';
 }
 async read(name){
  if(this.cache.has(name))return this.cache.get(name);
  const e=this.entries.get(name);if(!e)return null;
  if(!e.readable||e.size>this.budget)throw Error('Unsupported compression, encryption, or oversized Word XML.');this.budget-=e.size;
  let data=e.data;
  try{
   if(e.method===8){
    if(typeof DecompressionStream==='undefined')throw Error('Use a browser with raw DEFLATE support.');
    const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();data=new Uint8Array(e.size);let n=0;
    while(true){const {value,done}=await reader.read().catch(()=>{throw Error(DOCX_DAMAGED)});if(done)break;if(n+value.length>e.size){await reader.cancel();throw Error('Word part exceeds its declared size.')}data.set(value,n);n+=value.length}
    if(n!==e.size)throw Error(DOCX_DAMAGED);
   }
   if(data.length!==e.size||DocxPackage.crc(data)!==e.crc)throw Error(DOCX_DAMAGED);
   const text=new TextDecoder('utf-8',{fatal:true}).decode(data);if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error('Unsupported XML declarations.');
   this.cache.set(name,text);return text;
  }catch(err){throw docxError(err)}
 }
 write(replacements){
  const entries=new Map(this.entries),enc=new TextEncoder();
  for(const [name,text] of Object.entries(replacements)){
   const data=enc.encode(text);entries.set(name,{name,data,packed:data.length,size:data.length,method:0,crc:DocxPackage.crc(data),time:0,date:33,attr:0});
  }
  const chunks=[],central=[];let offset=0;
  for(const e of entries.values()){
   const name=enc.encode(e.name),head=new Uint8Array(30+name.length),h=new DataView(head.buffer),dir=new Uint8Array(46+name.length),d=new DataView(dir.buffer);
   h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(8,e.method,true);h.setUint16(10,e.time,true);h.setUint16(12,e.date,true);h.setUint32(14,e.crc,true);h.setUint32(18,e.packed,true);h.setUint32(22,e.size,true);h.setUint16(26,name.length,true);head.set(name,30);
   d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint16(10,e.method,true);d.setUint16(12,e.time,true);d.setUint16(14,e.date,true);d.setUint32(16,e.crc,true);d.setUint32(20,e.packed,true);d.setUint32(24,e.size,true);d.setUint16(28,name.length,true);d.setUint32(38,e.attr,true);d.setUint32(42,offset,true);dir.set(name,46);
   chunks.push(head,e.data);central.push(dir);offset+=head.length+e.data.length;
  }
  const size=central.reduce((n,c)=>n+c.length,0),end=new Uint8Array(22),v=new DataView(end.buffer);
  v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.size,true);v.setUint16(10,entries.size,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);
  const out=new Uint8Array(offset+size+22);let at=0;for(const c of [...chunks,...central,end]){out.set(c,at);at+=c.length}return out;
 }
 static crc(bytes){let c=-1;for(const b of bytes)c=(c>>>8)^CRC_TABLE[(c^b)&255];return (c^-1)>>>0}
}
if(typeof module!=='undefined')module.exports=DocxPackage;
