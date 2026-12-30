// CSV Checkup: pure CSV parsing, validation and exception export.
// No third-party dependencies.
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.Checkup=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function parseCSV(input){
    const text=String(input).replace(/^\uFEFF/,'');
    let rows=[], row=[], value='', quoted=false, closed=false;
    const endField=()=>{row.push(value);value='';closed=false;};
    const endRecord=()=>{endField();rows.push(row);row=[];};
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quoted){
        if(c==='"'){
          if(text[i+1]==='"'){value+='"';i++;}
          else {quoted=false;closed=true;}
        } else value+=c;
      } else if(c===','){endField();}
      else if(c==='\r'||c==='\n'){
        if(c==='\r'&&text[i+1]==='\n') i++;
        endRecord();
      } else if(c==='"'){
        if(value||closed)throw Error('Unexpected quote in record '+(rows.length+1));
        quoted=true;
      } else {
        if(closed)throw Error('Unexpected text after closing quote in record '+(rows.length+1));
        value+=c;
      }
    }
    if(quoted)throw Error('Unclosed quoted field in record '+(rows.length+1));
    if(value||row.length||closed)endRecord();
    if(!rows.length)throw Error('CSV is empty.');
    const headers=rows.shift();
    if(headers.some(h=>!h.trim()))throw Error('Every header needs a name.');
    if(new Set(headers).size!==headers.length)throw Error('Header names must be unique.');
    return {headers,rows};
  }
  const blank=v=>v===undefined||v.trim()==='';
  const numeric=v=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim())&&Number.isFinite(Number(v));
  function inspect(data,rules={}){
    const {headers,rows}=data;
    const required=rules.required||[], numbers=rules.numbers||[], key=rules.key||[];
    for(const i of [...required,...numbers,...key])
      if(!Number.isInteger(i)||i<0||i>=headers.length)throw Error('Unknown column index.');
    const counts=new Map(), results=[];
    const keys=rows.map(row=>key.length&&!key.some(i=>blank(row[i]))?JSON.stringify(key.map(i=>row[i].trim())):null);
    keys.forEach(k=>{if(k!==null) counts.set(k,1+(counts.get(k)||0));});
    rows.forEach((row,index)=>{
      const issues=[];
      if(row.length!==headers.length)issues.push('Width: '+row.length+' fields; expected '+headers.length);
      required.forEach(i=>{if(blank(row[i]))issues.push('Missing: '+headers[i]);});
      numbers.forEach(i=>{if(!blank(row[i])&&!numeric(row[i]))issues.push('Invalid number: '+headers[i]);});
      if(keys[index]!==null&&counts.get(keys[index])>1)issues.push('Duplicate key: '+key.map(i=>headers[i]).join(' + '));
      if(issues.length)results.push({record:index+2,row,issues});
    });
    return results;
  }
  function cell(value){
    let s=String(value??'');
    if(/^[\s\uFEFF]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  }
  function exceptionCSV(data,results){
    const headers=data.headers.slice(), max=results.reduce((max,r)=>Math.max(max,r.row.length),headers.length);
    for(let i=headers.length;i<max;i++)headers.push('(extra field '+(i+1)+')');
    return [['Source record','Issues',...headers],...results.map(r=>[r.record,r.issues.join('; '),...Array.from({length:max},(_,i)=>r.row[i]??'')])]
      .map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
  }
  return {parseCSV,inspect,exceptionCSV,numeric};
});
