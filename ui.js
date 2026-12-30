'use strict';
const by=id=>document.getElementById(id);
const limit=5*1024*1024;
const sample='sku,stock,unit_price,warehouse\r\nA01,0,19.50,North\r\nA02,,12,North\r\nA02,7,error,North\r\nA03,22,5.25,"South, Depot"\r\nA04,9,8.00,West';
let data=null,results=null;
function status(message,error=false){by('status').textContent=message;by('status').classList.toggle('error',error);}
function reset(){data=null;results=null;by('rules').hidden=true;by('result').hidden=true;by('options').replaceChildren();}
by('source').addEventListener('input',()=>{reset();status('Input edited. Read headers again.');});
by('file').addEventListener('change',async()=>{
  const f=by('file').files[0];if(!f)return;
  reset();if(f.size>limit){status('File exceeds 5 MB.',true);return;}
  try {by('source').value=await f.text();status('File loaded. Read headers to continue.');}
  catch{status('Could not read this file.',true);}
});
by('sample').onclick=()=>{by('source').value=sample;reset();by('parse').click();for(const e of by('options').querySelectorAll('input')){e.checked=e.dataset.rule==='key'?e.value==='0':e.dataset.rule==='numbers'?['1','2'].includes(e.value):['0','1'].includes(e.value);} };
by('clear').onclick=()=>{reset();by('source').value='';by('file').value='';status('Cleared.');};
by('parse').onclick=()=>{
  reset();
  try{
    const text=by('source').value;
    if(new Blob([text]).size>limit)throw Error('Input exceeds 5 MB.');
    data=Checkup.parseCSV(text);
    for(const [rule,title] of [['required','Required values'],['numbers','Numeric values'],['key','Unique key']]){
      const field=document.createElement('fieldset'),legend=document.createElement('legend');
      legend.textContent=title;field.append(legend);
      data.headers.forEach((header,i)=>{const label=document.createElement('label'), input=document.createElement('input');input.type='checkbox';input.dataset.rule=rule;input.value=i;label.append(input,document.createTextNode(header));field.append(label);});
      by('options').append(field);
    }
    by('rules').hidden=false;status(data.rows.length+' data records · '+data.headers.length+' columns');
  }catch(e){status(e.message,true);}
};
by('audit').onclick=()=>{
  if(!data)return;
  const pick=rule=>Array.from(by('options').querySelectorAll('input:checked')).filter(input=>input.dataset.rule===rule).map(input=>Number(input.value));
  results=Checkup.inspect(data,{required:pick('required'),numbers:pick('numbers'),key:pick('key')});
  by('summary').textContent=`${results.length} flagged / ${data.rows.length} total records · ${data.rows.length-results.length} clear`;
  by('export').disabled=!results.length;
  by('preview').textContent=results.length>200?'Showing first 200 flagged records; export includes all.':results.length?'All flagged records shown.':'No exceptions under the selected rules.';
  const table=by('table');table.replaceChildren();
  const add=(parent,tag,values)=>{const row=document.createElement('tr'); for(const value of values){const cell=document.createElement(tag);cell.textContent=value;row.append(cell);}parent.append(row);};
  const head=document.createElement('thead'),body=document.createElement('tbody');
  add(head,'th',['Source record','Issues',...data.headers]);
  for(const r of results.slice(0,200)) add(body,'td',[r.record,r.issues.join('; '),...data.headers.map((_,i)=>r.row[i]??'')]);
  table.append(head,body);by('result').hidden=false;
};
by('export').onclick=()=>{
  if(!results?.length)return;
  const a=document.createElement('a');a.download='csv-checkup-exceptions.csv';
  const url=URL.createObjectURL(new Blob([Checkup.exceptionCSV(data,results)],{type:'text/csv;charset=utf-8'}));
  a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
