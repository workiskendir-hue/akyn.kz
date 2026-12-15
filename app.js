(function(){
  var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var body=document.body;

  // шапка: прозрачная над фото, плотная дальше
  var bar=$('.bar'), hero=$('.hero');
  function solid(){bar.setAttribute('data-solid', window.scrollY > hero.offsetHeight - 120 || !sheet.hidden)}
  window.addEventListener('scroll',solid,{passive:true});

  // мобильное меню
  var burger=$('.burger'), sheet=$('.sheet');
  function menu(open){sheet.hidden=!open;burger.setAttribute('aria-expanded',open);body.style.overflow=open?'hidden':'';solid()}
  burger.addEventListener('click',function(){menu(sheet.hidden)});
  $$('.sheet a').forEach(function(a){a.addEventListener('click',function(){menu(false)})});
  solid();

  // подсветка текущего раздела
  var links=$$('.bar-nav a'), ids=links.map(function(a){return a.getAttribute('data-spy')});
  if('IntersectionObserver' in window){
    var spy=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting) links.forEach(function(a){a.classList.toggle('on',a.getAttribute('data-spy')===e.target.id)});
    })},{rootMargin:'-45% 0px -50% 0px'});
    ids.forEach(function(id){var el=document.getElementById(id); if(el) spy.observe(el)});
    // плавное появление
    var els=$$('.h2,.lead,.facts,.tl,.ach-media,.card,.book,.medals,.sc,.voice,.note,.ch,.verse,.family li,.mem-place');
    els.forEach(function(e){e.classList.add('reveal')});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(e){io.observe(e)});
  }


  // «читать полностью» на телефоне
  var more=$('.more'), prose=$('#bio-more');
  if(more && window.matchMedia('(max-width:640px)').matches){
    prose.classList.add('clip');
    more.addEventListener('click',function(){var o=more.getAttribute('aria-expanded')!=='true';
      more.setAttribute('aria-expanded',o);prose.classList.toggle('clip',!o);if(!o)document.getElementById('bio').scrollIntoView()});
  }

  // песня: пробуем включить сразу; если браузер не дал — включаем при первом касании страницы.
  // Кнопки работают как «звук вкл/выкл».
  var au=$('audio.song'), sbtn=$('.sound'), lbtn=$('.listen'), started=false, off=false;
  try{off=localStorage.getItem('akyn-mute')==='1'}catch(e){}
  au.volume=.8;
  function sync(){
    var on=!au.paused&&!au.muted;
    [sbtn,lbtn].forEach(function(b){b.setAttribute('data-on',on)});
    var lab=on?lbtn.getAttribute('data-mute'):lbtn.getAttribute('data-unmute');
    sbtn.setAttribute('aria-label',lab); sbtn.title=lab;
    $('span',lbtn).textContent=started?lab:lbtn.getAttribute('data-listen');
  }
  function play(){au.muted=false;var p=au.play();if(p&&p.then)p.then(function(){started=true;sync()}).catch(sync)}
  function toggle(){
    if(au.paused){play();off=false}
    else{au.muted=!au.muted;off=au.muted}
    try{localStorage.setItem('akyn-mute',off?'1':'0')}catch(e){}
    sync();
  }
  [sbtn,lbtn].forEach(function(b){b.addEventListener('click',toggle)});
  ['play','pause','ended','volumechange'].forEach(function(ev){au.addEventListener(ev,sync)});
  // вход: если браузер разрешил звук — песня уже играет и экрана входа нет;
  // если запретил — показываем экран «Кіру», нажатие на него включает песню.
  var gate=$('.gate');
  function leave(){gate.hidden=true;body.style.overflow='';try{sessionStorage.setItem('akyn-in','1')}catch(e){}}
  $('.gate-btn').addEventListener('click',function(){off=false;play();leave()});
  $('.gate-quiet').addEventListener('click',function(){off=true;try{localStorage.setItem('akyn-mute','1')}catch(e){}leave()});
  var seen=false; try{seen=sessionStorage.getItem('akyn-in')==='1'}catch(e){}
  if(!off){
    au.muted=false;
    var p=au.play();
    if(p&&p.then)p.then(function(){started=true;sync()}).catch(function(){
      if(!seen){gate.hidden=false;body.style.overflow='hidden';$('.gate-btn').focus()}
      else{ // в этой сессии уже входили — включим при первом касании
        var first=function(e){['pointerdown','keydown','touchstart'].forEach(function(ev){document.removeEventListener(ev,first,true)});
          if(e.target.closest&&e.target.closest('.sound,.listen,[data-yt],.sc'))return; if(au.paused&&!off)play()};
        ['pointerdown','keydown','touchstart'].forEach(function(ev){document.addEventListener(ev,first,true)});
      }
    });
  }

  // нажали плеер SoundCloud — фоновая песня замолкает, чтобы не играли две сразу
  var sc=$('.sc iframe');
  window.addEventListener('blur',function(){setTimeout(function(){if(document.activeElement===sc&&!au.paused)au.pause()},0)});

  // видео в окне
  var modal=$('.modal'), frame=$('.modal-frame'), link=$('.modal-link'), last=null;
  function openModal(id){au.pause();last=document.activeElement;
    frame.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="YouTube"></iframe>';
    link.href='https://www.youtube.com/watch?v='+id; modal.hidden=false; body.style.overflow='hidden'; $('.x',modal).focus()}
  function closeModal(){if(modal.hidden)return;modal.hidden=true;frame.innerHTML='';body.style.overflow='';if(last)last.focus()}
  $$('[data-yt]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();openModal(a.getAttribute('data-yt'))})});
  $('.x',modal).addEventListener('click',closeModal);
  modal.addEventListener('click',function(e){if(e.target===modal)closeModal()});

  // фотогалерея: стрелки, клавиши, свайп
  var lb=$('.lightbox'), lbi=$('img',lb), cnt=$('.lb-count'), ph=$$('.ph'), i=0, x0=null;
  function show(n){i=(n+ph.length)%ph.length;var s=$('img',ph[i]);lbi.src=s.currentSrc||s.src;lbi.alt=s.alt;$('.lb-cap').textContent=ph[i].getAttribute('data-cap')||'';cnt.textContent=(i+1)+' / '+ph.length;
    if(lb.hidden){last=document.activeElement;lb.hidden=false;body.style.overflow='hidden';$('.x',lb).focus()}}
  function closeLb(){if(lb.hidden)return;lb.hidden=true;body.style.overflow='';if(last)last.focus()}
  ph.forEach(function(b,n){b.addEventListener('click',function(){show(n)})});
  $('.x',lb).addEventListener('click',closeLb);
  $('.lb-prev').addEventListener('click',function(){show(i-1)});
  $('.lb-next').addEventListener('click',function(){show(i+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
  lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)show(i+(d<0?1:-1));x0=null});

  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){closeModal();closeLb();menu(false)}
    if(!lb.hidden&&e.key==='ArrowLeft')show(i-1);
    if(!lb.hidden&&e.key==='ArrowRight')show(i+1);
  });
})();

(function(){
  var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var chaps=$$('.chap'), rl=$$('.rail a'), cb=$('.chapbar'), cby=$('.cb-y'), cbt=$('.cb-t'), cbp=$('.cb-p'), story=$('#story');
  function upd(){
    var mid=window.innerHeight*0.35, cur=-1;
    chaps.forEach(function(c,i){if(c.getBoundingClientRect().top<mid)cur=i});
    rl.forEach(function(a,i){a.classList.toggle('on',i===cur);a.classList.toggle('done',i<cur)});
    var r=story.getBoundingClientRect(), inside=r.top<mid&&r.bottom>mid;
    if(cb){cb.classList.toggle('show',inside&&cur>=0);
      if(cur>=0){var a=rl[cur];cby.textContent=a.querySelector('.r-y').textContent;cbt.textContent=a.querySelector('.r-t').textContent}
      var k=Math.min(1,Math.max(0,(mid-r.top)/r.height));cbp.style.width=(k*100)+'%'}
  }
  window.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);upd();
})();
