const $=q=>document.querySelector(q);
const icons={
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  list:'M8 5h13M8 12h13M8 19h13M3 5h.7M3 12h.7M3 19h.7',
  down:'m6 9 6 6 6-6',left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',
  picture:'M4 3h16q1.5 0 1.5 2v14q0 2-1.5 2H4q-1.5 0-1.5-2V5Q2.5 3 4 3ZM3 17l5-5 4 4 3-3 6 6M17 8a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 1 1 3.2 0',
  edit:'M11 4H5q-2 0-2 2v13q0 2 2 2h13q2 0 2-2v-7M9 15l1-4 9-9 3 3-9 9-4 1ZM17 4l3 3',
  expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  minus:'M5 12h14',plus:'M5 12h14M12 5v14',close:'M5 5l14 14M19 5 5 19'
};
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
$('.tracks').innerHTML=Array.from({length:15},(_,i)=>'<path d="M-20 '+(103+i*4)+' C 220 '+(254-i*3)+' 471 '+(111+i*4)+' 718 '+(151+i*2.8)+' S1180 '+(214-i*2.7)+' 1470 '+(88+i*4)+'" fill="none" stroke="#e41a20" stroke-width=".85" opacity="'+(.09+i*.008)+'"/>').join('');
const asset=file=> 'assets/'+file;
const compact=matchMedia('(max-width:880px)');
const directory=$('#directory');
function fold(){
 directory.setAttribute('aria-expanded',String(!compact.matches));
 directory.tabIndex=compact.matches?0:-1;
}
compact.addEventListener('change',fold);
directory.onclick=()=>{if(compact.matches)directory.setAttribute('aria-expanded',String(directory.getAttribute('aria-expanded')!=='true'))};
$('#list').onclick=fold;
const dialog=$('dialog'), viewport=$('.viewport'), sheets=$('.sheets');
let key, page, pages, zoom, baseWidth;
let lastKey='';
function render(){
 if(dialog.open)dialog.close();
 const match=location.hash.match(/^#([zg])\/(\d+)$/);
 key=match?match[1]:'g';
 const {name,items}=guide[key];
 pages=items.flatMap((item,i)=>item.sections.map((section,j)=>({item,i,j,section})));
 page=match?Math.min(pages.length,Math.max(1,+match[2])):1;
 const {item,i,j,section:s}=pages[page-1];
 const title=name+'材料填写说明';
 document.title=title+' · '+item.title+' | 北交所体育产业资源交易平台';
 $('h1').textContent=title;
 $('#count').textContent='共 '+items.length+' 项材料';
 $('.position').textContent='第 '+(i+1)+' 项 / 共 '+items.length+' 项';
 $('nav [aria-current]')?.removeAttribute('aria-current');
 $('#'+key).setAttribute('aria-current','page');
 $('#download').href=asset(key+'.pdf');
 $('#download').download=title+'.pdf';
 $('#download').setAttribute('aria-label','下载'+title+' PDF');
 const link=(n,active,content)=>'<a href="#'+key+'/'+n+'"'+(active?' aria-current="page"':'')+'>'+content+'</a>';
 $('#list').innerHTML=items.map((m,n)=>link(1+pages.findIndex(p=>p.i===n),n===i,'<span>'+String(n+1).padStart(2,'0')+'</span>'+m.title+(n===i?icon('right'):''))).join('');
 $('#material').textContent=item.title;
 $('output').innerHTML='<b>'+page+'</b> &nbsp;/&nbsp; '+pages.length;
 $('#prev').disabled=page===1;
 $('#next').disabled=page===pages.length;
 const sections=$('#sections');
 sections.classList.toggle('many',item.sections.length>3);
 sections.innerHTML=item.sections.length>1?item.sections.map((section,n)=>link(page-j+n,n===j,section.name)).join(''):'';
 $('#points').innerHTML=(s.note?'<p class="note">'+s.note+'</p>':'')+'<ol>'+s.text.map(([title,body,examples])=>'<li><strong>'+title+'</strong><p>'+body+'</p>'+(examples?'<ul>'+examples.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'')+'</li>').join('')+'</ol>';
 const label=s.name||item.title;
 $('#previewtitle').textContent=label+' · 材料示例';
 $('#samples').innerHTML=s.images.map((id,n)=>{
  const caption=s.labels?.[n]||(s.images.length>1?'第 '+(n+1)+' 页':'');
  return '<button class="sample" aria-label="放大查看'+label+caption+'">'+(caption?'<span>'+caption+'</span>':'')+'<img src="'+asset(key+id+'.png')+'" alt="'+label+caption+'示例"></button>';
 }).join('');
 document.querySelectorAll('.sample').forEach((button,n)=>button.onclick=()=>show(n));
 fold();
 if(lastKey!==key)window.scrollTo(0,0);
 else if($('main').getBoundingClientRect().top<0)window.scrollTo(0,$('main').offsetTop-8);
 lastKey=key;
}
function scale(value){
 const x=(viewport.scrollLeft+viewport.clientWidth/2)/viewport.scrollWidth;
 const y=(viewport.scrollTop+viewport.clientHeight/2)/viewport.scrollHeight;
 zoom=Math.max(50,Math.min(400,value));
 sheets.style.width=Math.round(baseWidth*zoom/100)+'px';
 $('#reset').textContent=zoom+'%';
 $('#minus').disabled=zoom===50;
 $('#plus').disabled=zoom===400;
 viewport.scrollTo(x*viewport.scrollWidth-viewport.clientWidth/2,y*viewport.scrollHeight-viewport.clientHeight/2);
}
async function show(n){
 sheets.replaceChildren(...Array.from(document.querySelectorAll('.sample img'),img=>img.cloneNode()));
 dialog.showModal();
 await Promise.all(Array.from(sheets.children,img=>img.decode().catch(()=>{})));
 baseWidth=Math.min(920,viewport.clientWidth-parseFloat(getComputedStyle(viewport).paddingLeft)*2);
 scale(100);
 viewport.scrollTo(0,sheets.children[n].offsetTop-sheets.offsetTop);
}
$('#enlarge').onclick=()=>show(0);
$('#minus').onclick=()=>scale(zoom-25);
$('#plus').onclick=()=>scale(zoom+25);
$('#reset').onclick=()=>scale(100);
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('#prev').onclick=()=>location.hash=key+'/'+(page-1);
$('#next').onclick=()=>location.hash=key+'/'+(page+1);
addEventListener('hashchange',render);
render();
// 浏览器可能忽略 file:// 跨文件下载属性，此时在新标签中查看或保存原件。
if ($('#download').protocol==='file:') {
 const link=$('#download');
 link.removeAttribute('download');
 link.target='_blank';
 link.rel='noopener';
 link.innerHTML='<span data-icon="picture">'+icon('expand')+'</span>查看原文';
 const syncLink=()=>{
  link.removeAttribute('download');
  link.setAttribute('aria-label','查看'+guide[key].name+'材料填写说明 PDF');
 };
 syncLink();
 addEventListener('hashchange',syncLink);
}
