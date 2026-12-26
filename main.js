const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const LINES=['BIOS ............ OK','Kernel .......... loaded','Memory .......... ready','Services ........ started','Desktop ......... ready'];

// شاشة الإقلاع: مرة واحدة في الجلسة، في الرئيسية فقط، وتُنشأ بالجافاسكربت حتى لا تحجب الموقع إن تعطل
let seen=false;try{seen=sessionStorage.getItem('booted')}catch{}
if(document.body.dataset.page==='home'&&!reduce&&!seen){
  const b=document.createElement('div');b.id='boot';b.setAttribute('role','status');
  b.innerHTML='<div class="boot-in"><img src="team-logo.webp" alt="" width="96" height="96"><pre></pre><div class="bar"><i></i></div><span>Initializing System…</span><button type="button">تخطّي</button></div>';
  document.body.append(b);
  const pre=$('pre',b),bar=$('i',b);let n=0;
  const done=()=>{try{sessionStorage.setItem('booted','1')}catch{}clearInterval(t);b.classList.add('off');setTimeout(()=>b.remove(),600)};
  $('button',b).onclick=done;
  const t=setInterval(()=>{if(n<LINES.length){pre.textContent+=LINES[n++]+'\n';bar.style.width=n/LINES.length*100+'%'}else{clearInterval(t);setTimeout(done,350)}},380);
}

// شريط الحالة: مدة التشغيل الحقيقية للصفحة
const up=$('[data-up]');
if(up){
  const t0=Date.now(),p=v=>String(Math.floor(v)).padStart(2,'0');
  setInterval(()=>{const s=(Date.now()-t0)/1000;up.textContent=`${p(s/3600)}:${p(s/60%60)}:${p(s%60)}`},1000);
}

// الفيديوهات: أي بطاقة فيها data-video تفتح نافذة تشغيل (تُنشأ عند الحاجة)
const tiles=$$('.vtile[data-video]');
if(tiles.length){
  const d=document.createElement('dialog');d.setAttribute('aria-labelledby','dt');
  d.innerHTML='<div class="dlg-bar"><span id="dt"></span><button type="button" class="dlg-close" aria-label="إغلاق">×</button></div><video controls playsinline preload="metadata"></video>';
  document.body.append(d);const v=$('video',d);
  tiles.forEach(t=>{
    t.tabIndex=0;t.setAttribute('role','button');
    const open=()=>{$('#dt',d).textContent=$('strong',t).textContent;v.poster=t.dataset.poster||'';v.src=t.dataset.video;d.showModal();v.play().catch(()=>{})};
    t.onclick=open;t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};
  });
  d.addEventListener('close',()=>{v.pause();v.removeAttribute('src')});
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  $('.dlg-close',d).onclick=()=>d.close();
}

// البحث في دليل الأعضاء
const finder=$('#finder');
if(finder){
  const cards=$$('.person'),empty=$('#finder-empty');
  const norm=t=>t.toLowerCase().replace(/[\u064B-\u065F]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
  finder.addEventListener('input',()=>{
    const q=norm(finder.value);let n=0;
    cards.forEach(c=>{const hit=!q||norm(c.textContent).includes(q);c.hidden=!hit;n+=hit});
    empty.hidden=n>0;
  });
}

// صورة ناقصة: نزيل الوسم المكسور فتظهر الأيقونة البديلة
$$('.avatar img').forEach(img=>{const hide=()=>img.remove();img.addEventListener('error',hide);if(img.complete&&!img.naturalWidth)hide()});

// تكبير لقطات التطبيق
const shots=$$('.shot');
if(shots.length){
  const z=document.createElement('dialog');z.className='zoom';z.setAttribute('aria-label','صورة مكبرة');
  z.innerHTML='<div class="dlg-bar"><span></span><button type="button" class="dlg-close" aria-label="إغلاق">×</button></div><div class="zoom-scroll"><img alt=""></div>';
  document.body.append(z);
  shots.forEach(b=>b.onclick=()=>{const i=$('img',b);$('img',z).src=i.src;$('img',z).alt=i.alt;$('span',z).textContent=i.alt;z.showModal()});
  $('.dlg-close',z).onclick=()=>z.close();
  z.onclick=e=>{if(e.target===z)z.close()};
}
