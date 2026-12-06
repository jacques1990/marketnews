const el=(tag,txt)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;return n};
const by=id=>document.getElementById(id);
function coverFor(heading) {
 const title = heading.toLowerCase();
 if (/\b(ai|chips?|nvidia|tech|technology|semiconductor)\b/.test(title)) return ['Technology','technology'];
 if (/\b(stocks?|nasdaq|equities|shares?|markets?)\b/.test(title)) return ['Markets','markets'];
 if (/earnings|s&p|profits?/.test(title)) return ['Earnings','economy'];
 return ['Daily brief','markets'];
}
async function load(){
 const res=await fetch('edition.json',{cache:'no-store'});if(!res.ok)throw Error();
 const d=await res.json();
 by('date').textContent=new Intl.DateTimeFormat('en-CA',{dateStyle:'full',timeZone:'America/Toronto'}).format(new Date(d.date+'T12:00:00-05:00'));
 by('status').textContent=d.snapshot+' · '+d.stories.length+' stories';
 if(d.pdf){by('pdf').href=d.pdf;by('pdf').hidden=false}
 const entries=d.stories.map((s,i)=>{
 const row=el('details');row.id='story-'+(i+1);row.append(el('summary',(i+1)+'. '+s.heading));
 for(const p of s.paragraphs)row.append(el('p',p));
 if(s.mnq)row.append(el('p','MNQ · '+s.mnq));
 const src=el('div');src.className='sources';for(const [label,url] of s.sources){if(!/^https?:\/\//i.test(url))continue;const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';src.append(a)}row.append(src);by('list').append(row);return row});
 const filter=()=>{const q=by('filter').value.toLowerCase().trim();let n=0;for(const r of entries){r.hidden=!r.textContent.toLowerCase().includes(q);if(!r.hidden)n++}by('count').textContent=n===0?'No matching stories.':n+' of '+entries.length+' stories'};
 by('filter').oninput=filter;filter();
 for(const i of d.top){const s=d.stories[i],a=el('a');a.className='lead';const [section,photo]=coverFor(s.heading);a.style.setProperty('--photo','url(photos/'+photo+'.jpg)');a.append(el('small',section));a.href='#'+entries[i].id;a.append(el('h3',s.heading),el('p',s.summary||s.paragraphs[0].split(/(?<=\.)\s+(?=[A-Z])/)[0]));a.onclick=()=>{by('filter').value='';filter();entries[i].open=true};by('top').append(a)}
 for(const event of d.events){const card=el('article');const [time,...name]=event.split(' | ');card.append(el('b',time),el('span',name.join(' | ')));by('events').append(card)}
 if(!d.events.length)by('events').append(el('p','No upcoming events listed in this edition.'));
 const target=entries.find(r=>'#'+r.id===location.hash);if(target){target.open=true;target.scrollIntoView()}
}
load().catch(()=>by('status').textContent='Edition could not load. Refresh to try again.');
