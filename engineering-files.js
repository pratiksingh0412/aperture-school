'use strict';
// No uploads. Build the student's files in memory and hand them directly to their browser.
const proofFiles = (()=>{
 const encoder=new TextEncoder();
 function save(name,content,type='text/plain;charset=utf-8'){
   const a=document.createElement('a');
   const href=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}));
   a.download=name;a.href=href;
   document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(href),60000);
 }
 function archive(files){
   const entries=Object.entries(files);
   if(!entries.length||entries.length>50)throw Error('Invalid file list.');
   const chunks=[],directory=[];
   let offset=0,size=0;
   function block(n,fields){
     const b=new Uint8Array(n),v=new DataView(b.buffer);
     for(const [start,k,value] of fields)v['setUint'+k](start,value,true);
     return b;
   }
   for(const [key,value] of entries){
     if(!/^[\w-]+\.[\w-]+$/.test(key))throw Error('Invalid file name.');
     const name=encoder.encode(key),bytes=encoder.encode(value);
     if(bytes.length>2000000)throw Error('File too large for the starter project.');
     let crc=-1;
     for(const x of bytes){
       crc^=x;
       for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
     }
     const header=block(26,[[0,16,20],[2,16,2048],[8,16,33],[10,32,~crc],[14,32,bytes.length],[18,32,bytes.length],[22,16,name.length]]);
     chunks.push(block(4,[[0,32,0x04034b50]]),header,name,bytes);
     directory.push(block(6,[[0,32,0x02014b50],[4,16,20]]),header,block(14,[[10,32,offset]]),name);
     offset+=30+name.length+bytes.length;size+=46+name.length;
   }
   const end=block(22,[[0,32,0x06054b50],[8,16,entries.length],[10,16,entries.length],[12,32,size],[16,32,offset]]);
   return new Blob([...chunks,...directory,end],{type:'application/zip'});
 }
 function element(tag,text,cls){
   const node=document.createElement(tag);
   if(text!=null)node.textContent=text;
   if(cls)node.className=cls;
   return node;
 }
 function pair(list,key,val){
   const row=element('div');row.append(element('dt',key),element('dd',val));list.append(row);
 }
 function safeNote(value){
   return value.trim().split(/\r?\n/).map(l=>'    '+l).join('\n');
 }
 async function read(url){
   const r=await fetch(url,{credentials:'omit',redirect:'error'});
   if(!r.ok)throw Error('Source unavailable. Check your connection and try again.');
   return r.text();
 }
 return {save,archive,element,pair,safeNote,read};
})();
