const $=s=>document.querySelector(s), modal=$('dialog'), esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths=[
'M4 3h11l5 5v13H4z M14 3v6h6M8 13h8m-8 4h6',
'M4 4h16v16H4zM8 12l3 3 6-7',
'M4 7h15v13H4zM7 4h15v12M8 12h7m-7 4h5',
'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',
'M12 3v4m-7-2 3 3M2 12h5m5-2 9 5-5 1-1 5z',
'M5 3h14v18l-7-5-7 5z',
'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
'M3 6h7l2 3h9v11H3z',
'M4 12l5 5L20 6']
const icon=(i,n=19)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'
const colors=[['#174fbc','#e5efff'],['#7138b7','#f0e8ff'],['#067366','#d8f6ee'],['#a94e12','#ffeddd'],['#145d91','#dff3ff']]
const tag=f=>'<div class="tag" style="--ink:'+colors[f][0]+';--bg:'+colors[f][1]+'"><i>'+icon(f,24)+'</i>'+formats[f]+'</div>'
let db={own:[],marks:[],done:[],retry:[]},tab=0,visible=[],timer,temporary=false
try{db=JSON.parse(localStorage.getItem('sv2v1'))||db}catch{temporary=true}
function save(){if(temporary)return false;try{localStorage.setItem('sv2v1',JSON.stringify(db))}catch{alert('Speicherung fehlgeschlagen. Bitte eigene Inhalte exportieren.');return false}return true}
function toast(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2400)}
const all=()=>[...db.own,...seed], has=(k,id)=>db[k].includes(id)
function set(k,id,v){db[k]=db[k].filter(x=>x!==id);if(v)db[k].push(id)}
const choices=(arr,v)=>arr.map((x,i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+esc(x)+'</option>').join('')
function select(id,label,arr){return '<select id="'+id+'" aria-label="'+label+'"><option value="">'+label+'</option>'+choices(arr)+'</select>'}
function navigate(i){
if(i===0&&location.hash&&document.querySelector('#topic'))history.replaceState(null,'',location.pathname+location.search);
tab=i
$('#book').innerHTML=''
$('nav').innerHTML=['Lernübersicht','Merkliste','Eigene Inhalte'].map((x,j)=>'<button class="'+(i===j?'active':'')+'" onclick="navigate('+j+')">'+icon([8,5,9][j])+x+'</button>').join('')
$('#heading').textContent=['Lerneinheiten','Merkliste','Eigene Inhalte'][i]
$('#tools').innerHTML=i===2?'<p>Erstellen Sie eigene Einheiten oder tauschen Sie diese als JSON-Datei aus. Der Lernfortschritt bleibt privat.</p><div class="actions"><button class="secondary" onclick="document.getElementById(\'file\').click()">Importieren</button><input hidden type="file" id="file" accept=".json" onchange="importData(this)"><button class="secondary" onclick="exportData()">Alle exportieren</button></div>':''
$('#filters').innerHTML='<label class="search">'+icon(7,21)+'<input type="search" aria-label="Lerneinheiten durchsuchen" placeholder="Lerneinheiten suchen …" id="query"></label>'+select('topic','Alle Kapitel',topics)+select('level','Schwierigkeit',levels)+select('format','Alle Formate',formats)
let sel=$('#topic')
for(let c=0;c<chapters.length;c++){let t=chapterMap.indexOf(c);sel.appendChild(Array.from(sel.options).find(o=>o.value===String(t)))}
$('#filters').oninput=e=>{if(e.target.id==='topic'){location.hash=e.target.value===''?'alle':'kapitel-'+(chapterMap[+e.target.value]+1)}render()};render()
}
function render(){
let items=all(),n=seed.filter(x=>has('done',x.id)).length
$('#progress').innerHTML='<div><span>Lernfortschritt</span><span>'+n+' von '+seed.length+' abgeschlossen</span></div><progress aria-label="Lernfortschritt" value="'+n+'" max="'+seed.length+'"></progress>'
if(temporary)$('#privacy').textContent='Nur für diese Sitzung · Details'
bookView()
let q=$('#query').value.toLowerCase().trim().replace(/einbruch[- ]diebstahl/g,'einbruchdiebstahl')
visible=items.filter(x=>(!tab||(tab===1?has('marks',x.id):db.own.includes(x)))&&[['topic','t'],['format','f'],['level','l']].every(([id,k])=>!$('#'+id).value||x[k]==$('#'+id).value)&&[x.title,x.q,x.a,x.b,x.ref,x.p,topics[x.t],topics[x.t].replaceAll(" ",""),formats[x.f],states[x.s]].join(' ').toLowerCase().includes(q))
$('#count').textContent=visible.length
$('#grid').innerHTML=visible.map((x,i)=>'<article><div class="row">'+tag(x.f)+'<button class="mark '+(has('marks',x.id)?'saved':'')+'" aria-label="Merkliste für '+esc(x.title)+' umschalten" aria-pressed="'+has('marks',x.id)+'" onclick="mark('+i+')">'+icon(5,22)+'</button></div><h3><button onclick="study('+i+')">'+esc(x.title)+'</button></h3><p class="topic">'+topics[x.t]+'</p>'+(x.s?'<div class="flag">'+states[x.s]+'</div>':'')+(has('done',x.id)?'<div class="flag done">✓ Abgeschlossen</div>':has('retry',x.id)?'<div class="flag">Zur Wiederholung</div>':'')+'<div class="meta"><span class="level">'+[0,1,2].map(j=>'<i class="'+(j<=x.l?'on':'')+'" style="height:'+(6+4*j)+'px"></i>').join('')+'</span>'+levels[x.l]+'<span class="time"></span>'+icon(6,17)+x.m+' Min.</div></article>').join('')||'<div class="empty">'+(tab===1&&!db.marks.length?'Über das Lesezeichen speichern Sie Einheiten zum Wiederholen.':tab===2&&!db.own.length?'Hier erscheinen Ihre selbst erstellten und importierten Inhalte.':'Keine passenden Einheiten.')+'<button class="secondary" onclick="navigate('+(tab===2&&!db.own.length||tab===1&&!db.marks.length?0:tab)+')">Zurück zur Auswahl</button></div>'
}
function mark(i){let id=visible[i].id;set('marks',id,!has('marks',id));save();render();toast(has('marks',id)?'Auf der Merkliste':'Von der Merkliste entfernt')}
function show(top,body){modal.innerHTML='<div class="row">'+top+'<button aria-label="Schließen" class="close" onclick="modal.close()">×</button></div>'+body;if(!modal.open)modal.showModal();modal.scrollTop=0}
function refs(x){return x.ref.split('\n').map(s=>{let [name,url]=s.split('|');return /^https:\/\/[^\s]+$/.test(url||'')?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(name)+'</a>':esc(s)}).join('<br>')}
function study(i){
let x=visible[i],picked=[],auto=x.opts.length>0,own=db.own.includes(x)
if(auto&&!x.order){
let indexes=x.opts.map((_,j)=>j)
for(let j=indexes.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[indexes[j],indexes[k]]=[indexes[k],indexes[j]]}
x={...x,opts:indexes.map(j=>x.opts[j]),key:x.key.map(j=>indexes.indexOf(j))}
}
show(tag(x.f),'<h2>'+esc(x.title)+'</h2><small>'+topics[x.t]+' · '+levels[x.l]+' · '+x.m+' Min. · '+states[x.s]+(own?' · Eigener Inhalt':' · PDF-S. '+esc(x.p))+'</small><p>'+esc(x.q)+'</p><div id="work">'+(auto?'<small>'+(x.order?'Auswahl erneut anklicken, um sie zurückzunehmen.':'Eine oder mehrere Antworten sind möglich.')+'</small><div id="opts"></div>':x.f===2?'':'<textarea rows="4" placeholder="Ihre Überlegungen …" aria-label="Ihre Überlegungen"></textarea>')+'</div><div id="result" aria-live="polite"></div><div class="actions" id="buttons"><button class="primary" id="check">'+(auto?'Antwort prüfen':x.f===2?'Karte umdrehen':'Lösung anzeigen')+'</button>'+(own?'<button class="secondary" id="edit">Bearbeiten</button>':'')+'</div>')
if(own)$('#edit').onclick=()=>editor(visible[i])
function options(finish=false){$('#opts').innerHTML=x.opts.map((s,j)=>{let k=picked.indexOf(j),correct=x.order?x.key[k]===j:x.key.includes(j)===(k>=0);return '<button class="choice '+(finish?correct?'right':'wrong':k>=0?'chosen':'')+'" aria-pressed="'+(k>=0)+'" '+(finish?'disabled':'')+'>'+(x.order?(k<0?'○':k+1+'.'):(k<0?'□':'☑'))+' '+esc(s)+(finish?(x.order?' · Position '+(x.key.indexOf(j)+1):x.key.includes(j)?' · richtig':' · falsch'):'')+'</button>'}).join('')
if(!finish)document.querySelectorAll('.choice').forEach((el,j)=>el.onclick=()=>{picked=picked.includes(j)?picked.filter(y=>y!==j):[...picked,j];options();$('#result').textContent='';document.querySelectorAll('.choice')[j].focus()})}
if(auto)options()
$('#check').onclick=()=>{
if(auto&&(!picked.length||x.order&&picked.length<x.opts.length)){$('#result').textContent=x.order?'Bitte alle Schritte ordnen.':'Bitte eine Antwort auswählen.';return}
let ok=!auto||picked.length===x.key.length&&picked.every((v,k)=>x.order?x.key[k]===v:x.key.includes(v))
if(auto)options(true)
$('#result').innerHTML='<div class="solution '+(!ok?'wrong':'')+'"><strong>'+(auto?ok?'Richtig gelöst':'Noch nicht richtig':'Musterlösung')+'</strong><p>'+esc(x.a)+'</p><strong>Begründung</strong><p>'+esc(x.b)+'</p></div><div class="answer"><b>'+states[x.s]+'</b> · '+(own?'Eigene Angabe, ungeprüft':x.s===1?'Ergebnis im Einzelfall offen':x.t===10?'Methodischer Hinweis':'Für die genannte Klausel oder Norm')+'<br>'+(x.p?'Günther, Sachversicherung II · PDF-S. '+esc(x.p)+'<br>':'')+refs(x)+'</div>'
if(auto){set('done',x.id,ok);set('retry',x.id,!ok);save();render()}
$('#buttons').innerHTML='<button class="primary" id="finish">'+(auto?ok?'Weiter':'Erneut versuchen':'Verstanden')+'</button><button class="secondary" id="later">Später wiederholen</button>'
$('#finish').onclick=()=>{if(!ok)return study(i);set('done',x.id,true);set('retry',x.id,false);save();render();if(i+1<visible.length)study(i+1);else modal.close()}
$('#later').onclick=()=>{set('marks',x.id,true);set('retry',x.id,true);set('done',x.id,false);save();render();modal.close();toast('Zur Wiederholung auf der Merkliste')}
$('#result').scrollIntoView({block:'nearest'})
}
}
$('#info').onclick=()=>show('<b>Lehrgrundlage</b>','<h2>Sachversicherung II</h2><p>Prof. Dr. Dirk-Carsten Günther, ivwKöln, TH Köln. Die Seitenangaben zählen die PDF-Seiten ab dem Titelblatt. Der Dateiname nennt die 4. Auflage 2025, das Titelblatt die 3. Auflage 2024. Alle zehn Fachkapitel und beide Anhänge sind mit Lerntexten und Übungen vertreten. Die Aufgaben sind didaktische Bearbeitungen mit eigenen Lösungsvorschlägen. Der vollständige Buchtext, die Medien und die vollständigen Klausuren sind hier nicht enthalten. Die PDF-Seiten der Altklausuren sind jeweils zuerst genannt.</p><p><b>Gesichert</b> gilt für die im Fall vorgegebene Klausel, die genannte Norm oder den wiedergegebenen Entscheidungssatz. AVB sind Vertragsbedingungen. Prüfen Sie stets die vereinbarte Fassung.</p><p><b>Offene Frage</b> kennzeichnet eine noch erforderliche Tatsachenklärung oder Auslegung. Die Lösung zeigt einen möglichen Prüfungsweg.</p><p><b>Fundstelle prüfen</b> kennzeichnet noch nicht bestätigte Nachweise. Eigene Inhalte und deren Einstufung werden nicht redaktionell geprüft.</p><p>Lösungen enthalten Links zu den verwendeten Urteilen und Gesetzen, soweit einschlägig. Zeitangaben sind Richtwerte. Freitext wird nur zum Selbstvergleich angezeigt und beim Schließen verworfen.</p>')
function editor(x={t:0,l:0,f:0,m:5,s:2,opts:[],key:[]}){
const field=(k,label,multi=false,req=true)=>'<label>'+label+(multi?'<textarea rows="3" name="'+k+'" '+(req?'required':'')+'>'+esc(x[k])+'</textarea>':'<input name="'+k+'" value="'+esc(x[k])+'" '+(req?'required':'')+'>')+'</label>'
const list=(k,label,arr)=>'<label>'+label+'<select name="'+k+'">'+choices(arr,x[k])+'</select></label>'
show('<b>Eigene Inhalte</b>','<h2>'+(x.id?'Inhalt bearbeiten':'Inhalt erstellen')+'</h2><form>'+field('title','Titel')+'<div class="split">'+list('t','Thema',topics)+list('f','Lernformat',formats)+list('l','Schwierigkeit',levels)+'<label>Dauer in Minuten<input type="number" min="1" max="300" required name="m" value="'+x.m+'"></label></div>'+field('q','Aufgabenstellung',true)+'<div id="extra"><label id="sort"><input type="checkbox" style="width:auto" name="order" '+(x.order?'checked':'')+'> Reihenfolge statt Mehrfachauswahl</label>'+field('opts','Antwortmöglichkeiten, eine pro Zeile',true,false)+field('key','Richtige Nummern ab 1, z. B. 1,3 oder Reihenfolge 2,3,1',false,false)+'</div>'+field('a','Lösung',true)+field('b','Kurze Begründung',true)+list('s','Quellenstatus',states)+field('p','PDF-Seiten im iBook (optional)',false,false)+field('ref','Normen und Nachweise (optional, je Zeile Titel|https://…)',true,false)+'<p id="error" role="alert"></p><small>Lokale Speicherung in diesem Browser. Für eine Sicherung bitte exportieren.</small><div class="actions"><button class="primary">Speichern</button>'+(x.id?'<button type="button" class="secondary" id="remove">Löschen</button>':'')+'</div></form>')
let form=$('form'),el=form.elements
el.opts.value=x.opts.join('\n');el.key.value=x.key.map(i=>i+1).join(',')
el.f.onchange=()=>{$('#extra').hidden=![1,4].includes(+el.f.value);$('#sort').hidden=+el.f.value!==4};el.f.onchange()
if(x.id)$('#remove').onclick=()=>{if(confirm('Diesen eigenen Inhalt löschen?')){db.own=db.own.filter(y=>y!==x);['marks','done','retry'].forEach(k=>set(k,x.id,false));save();modal.close();navigate(2)}}
form.onsubmit=e=>{e.preventDefault();let y=Object.fromEntries(new FormData(form));for(let k of ['t','f','l','s','m'])y[k]=+y[k]
y.order=y.f===4&&el.order.checked;y.opts=$('#extra').hidden?[]:y.opts.split('\n').map(s=>s.trim()).filter(Boolean);y.key=$('#extra').hidden?[]:y.key.split(',').map(s=>Number(s)-1)
if(!valid(y)){$('#error').textContent='Bitte Pflichtfelder, mindestens zwei Optionen und die richtigen Nummern prüfen. Bei Reihenfolgen jede Nummer genau einmal angeben.';return}
y.id=x.id||crypto.randomUUID();db.own=[y,...db.own.filter(z=>z!==x)];set('done',y.id,false);set('retry',y.id,false);save();modal.close();navigate(2)}
}
function valid(x){return ['title','q','a','b'].every(k=>typeof x[k]==='string'&&x[k].trim())&&typeof x.p==='string'&&typeof x.ref==='string'&&[topics,formats,levels,states].every((a,i)=>{let n=x['tfls'[i]];return Number.isInteger(n)&&!!a[n]})&&Number.isInteger(x.m)&&x.m>0&&x.m<=300&&Array.isArray(x.opts)&&Array.isArray(x.key)&&typeof x.order==='boolean'&&(!x.order||x.f===4)&&([1,4].includes(x.f)?x.opts.length>1&&x.opts.every(s=>typeof s==='string'&&s.trim())&&x.key.length>0&&x.key.every(i=>Number.isInteger(i)&&i>=0&&i<x.opts.length)&&new Set(x.key).size===x.key.length&&(!x.order||x.key.length===x.opts.length):!x.opts.length&&!x.key.length)}
function exportData(){if(!db.own.length)return toast('Noch keine eigenen Inhalte vorhanden.');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db.own,null,2)],{type:'application/json'}));a.download='Sachversicherung-II.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
async function importData(input){try{let file=input.files[0];if(!file)return;if(file.size>3000000)throw Error();let arr=JSON.parse(await file.text());if(!Array.isArray(arr)||!arr.length||!arr.every(valid))throw Error();if(!confirm(arr.length+' Einheiten als neue Kopien importieren?'))return;db.own=[...arr.map(x=>({...x,id:crypto.randomUUID(),s:2})),...db.own];save();navigate(2);toast('Importiert. Bitte Fundstellen prüfen.')}catch{alert('Bitte eine gültige exportierte JSON-Datei bis 3 MB wählen.')}finally{input.value=''}}
$('#create').onclick=()=>editor()

function progressInfo(){
show('<b>Persönlicher Lernstand</b>','<h2>Wer sieht meinen Fortschritt?</h2><p>Der Zugang ist offen und ohne Anmeldung möglich. Diese Website überträgt Antworten, Lernstand, Merkliste und eigene Aufgaben nicht an einen Server. Der Lernstand zählt die 140 Buchübungen, eigene Aufgaben werden separat angezeigt.</p><p>Ein anderes Gerät oder ein anderes Browserprofil beginnt mit einem eigenen Lernstand. Wer auf einem gemeinsam genutzten Gerät dasselbe Browserprofil benutzt, kann gespeicherte Daten sehen.</p><p>Beim Löschen der Websitedaten gehen lokale Einträge verloren. Freitextantworten bleiben nur bis zum Schließen der Aufgabe erhalten. Im privaten Modus oder bei gesperrtem Speicher können Einträge nach der Sitzung verschwinden.</p><button class="secondary" id="resetProgress">Lernstand und Merkliste zurücksetzen</button>')
$('#resetProgress').onclick=()=>{if(confirm('Lernstand und Merkliste in diesem Browserprofil löschen? Eigene Aufgaben bleiben erhalten.')){db.done=[];db.retry=[];db.marks=[];save();render();modal.close()}}
}
function cap(i){return i<10?'Kapitel '+(i+1):'Anhang '+(i-9)}
function overview(){history.replaceState(null,'',location.pathname+location.search);navigate(0);$('#book').scrollIntoView()}
function openChapter(c){let hash='#kapitel-'+(c+1);if(location.hash===hash)readHash();else location.hash=hash}
function readHash(){
let m=location.hash.match(/^#kapitel-(\d+)$/),c=m?Number(m[1])-1:-1
if(c<0||c>=chapters.length){if(tab===0){$('#topic').value='';render()}return}
let t=chapterMap.indexOf(c)
if(tab!==0||$('#topic').value!==String(t)){navigate(0);history.replaceState(null,'','#kapitel-'+(c+1));$('#topic').value=t;render()}
$('#book').scrollIntoView()
}
function bookView(){
if(tab!==0){$('#book').innerHTML='';return}
let sel=$('#topic').value,idx=sel===''?-1:chapterMap[Number(sel)]
if($('#book').dataset.state===String(idx)&&$('#book').firstChild){counts();return}
$('#book').dataset.state=idx
if(idx===-1){
$('#book').innerHTML='<div class="booktop"><h2>Kapitel im iBook</h2><button class="secondary" onclick="document.getElementById(\'units\').scrollIntoView()">Alle Übungen</button></div><div class="catalog">'+chapters.map(([name,p],i)=>'<button class="chapter" onclick="openChapter('+i+')"><span class="num">'+(i<10?String(i+1).padStart(2,'0'):'A'+(i-9))+'</span><span class="caption"><b>'+name+'</b><small>PDF-S. '+p+' · <span data-count="'+i+'"></span></small></span><i>›</i></button>').join('')+'</div>'
}else{
let [name,p,...parts]=chapters[idx]
$('#book').innerHTML='<div class="booktop"><button onclick="overview()">'+icon(8)+' Alle Kapitel</button><small>'+cap(idx)+' · PDF-S. '+p+' · <span data-count="'+idx+'"></span></small></div><div class="reader"><h2>'+name+'</h2><div class="lessons">'+[0,2,4].map(n=>'<section><h3>'+parts[n]+'</h3><p>'+parts[n+1]+'</p></section>').join('')+'</div><div class="actions"><button class="primary" onclick="document.getElementById(\'units\').scrollIntoView()">Übungen ansehen</button>'+(idx<11?'<button class="secondary" onclick="openChapter('+(idx+1)+')">Weiter zu '+cap(idx+1)+'</button>':'')+'</div></div>'
}
counts()
}
function counts(){
document.querySelectorAll('[data-count]').forEach(el=>{let xs=seed.filter(x=>chapterMap[x.t]===Number(el.dataset.count)),n=xs.filter(x=>has('done',x.id)).length;el.textContent=n?n+' von '+xs.length+' fertig':xs.length+' Übungen'})
}
window.addEventListener('hashchange',readHash)
navigate(0)
readHash()
