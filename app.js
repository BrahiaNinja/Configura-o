'use strict';
const $ = (q,scope=document) => scope.querySelector(q);
const $$ = (q,scope=document) => Array.from(scope.querySelectorAll(q));
const isPortfolio = document.body.classList.contains('gallery');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const languageSelect = $('#language');
const read = key => {try{return localStorage.getItem(key)}catch{return null}};
const save = (key,value) => {try{localStorage.setItem(key,value)}catch{}};
const known = language => Object.hasOwn(languages,language);
const url = new URL(location.href);
const browser = navigator.language.toLowerCase();
const preferred = [url.searchParams.get('lang'),read('landingpro-language'),browser==='pt-pt'?'pt':browser.startsWith('pt')?'br':browser.slice(0,2),'br'].find(known);
let text;
function val(path){return path.split('.').reduce((obj,key)=>obj[key],text)}
const waLink = message => 'https://wa.me/5511978807788?text='+encodeURIComponent(message);
function translate(lang){
 text=languages[lang];
 document.documentElement.lang=text.locale;
 document.title=isPortfolio?text.gallery+' | Landing Pro':text.title;
 $('meta[name="description"]').content=isPortfolio?text.gallerySub:text.lead;
 languageSelect.value=lang;
 $('#choice').textContent=lang==='br'?'PT':lang.toUpperCase();
 $$('[data-i]').forEach(el=>el.textContent=val(el.dataset.i));
 $$('[data-a]').forEach(el=>el.setAttribute('aria-label',val(el.dataset.a)));
 $$('[data-ph]').forEach(el=>el.placeholder=val(el.dataset.ph));
 $$('[data-options]').forEach(el=>Array.from(el.options).forEach((o,i)=>o.textContent=val(el.dataset.options)[i]));
 $$('.whatsapp').forEach(el=>el.href=waLink(text.wa));
 $$('a[href^="index.html"],a[href^="portfolio.html"]').forEach(a=>{
  const link=new URL(a.href);link.searchParams.set('lang',lang);
  a.setAttribute('href',link.pathname.split('/').pop()+link.search+link.hash);
 });
 save('landingpro-language',lang);
 if($('.motion'))setMotion(document.body.classList.contains('still'));
}
function setMotion(pause){
 document.body.classList.toggle('still',pause);
 const b=$('.motion');b.title=pause?text.play:text.pause;b.setAttribute('aria-label',b.title);
}
translate(preferred);
languageSelect.addEventListener('change',()=>{
 translate(languageSelect.value);
 const target=new URL(location.href);target.searchParams.set('lang',languageSelect.value);
 try{history.replaceState(null,'',target)}catch{}
});
const toggle=$('#menu'),nav=$('nav');
function showNav(open){toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)}
toggle.addEventListener('click',()=>showNav(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))showNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){showNav(false);toggle.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))showNav(false)});
matchMedia('(max-width:1020px)').addEventListener('change',()=>showNav(false));
if(isPortfolio){
 $$('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  $$('[data-filter]').forEach(n=>n.setAttribute('aria-pressed',String(n===button)));
  const category=button.dataset.filter;
  $$('.project').forEach(card=>card.hidden=category!=='0' && card.dataset.cat!==category);
 }));
}else{
 const sky=$('.stars'),hero=$('.hero'),motion=$('.motion');
 let seed=361;
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 for(let i=0;i<148;i++){
  let star=document.createElement('i');
  star.style.cssText='left:'+random()*100+'%;top:'+random()*100+'%;--s:'+(random()*1.65+.65)+'px;--o:'+(random()*.73+.18)+';--delay:'+(-random()*5)+'s';
  sky.append(star);
 }
 setMotion(read('landingpro-pause')==='yes');
 motion.addEventListener('click',()=>{
  const still=!document.body.classList.contains('still');setMotion(still);save('landingpro-pause',still?'yes':'no');
 });
 const parallax=(x,y)=>{hero.style.setProperty('--mx',x+'px');hero.style.setProperty('--my',y+'px')};
 hero.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType!=='mouse'||document.body.classList.contains('still'))return;
  const box=hero.getBoundingClientRect();parallax((e.clientX/box.width-.5)*22,((e.clientY-box.top)/box.height-.5)*18);
 });
 hero.addEventListener('pointerleave',()=>parallax(0,0));
 const links=$$('nav a'),sections=links.map(a=>$(a.hash)),fab=$('.fab');
 let scheduled=false;
 function current(){
  const cutoff=window.innerHeight*.33,active=sections.filter(s=>s.getBoundingClientRect().top<cutoff).sort((a,b)=>b.offsetTop-a.offsetTop)[0];
  links.forEach(link=>{if(active&&link.hash==='#'+active.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
  fab.classList.toggle('show',hero.getBoundingClientRect().bottom<90&&$('#analise').getBoundingClientRect().top>window.innerHeight*.75);
  scheduled=false;
 }
 function onScroll(){if(!scheduled){scheduled=true;requestAnimationFrame(current)}}
 window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);current();
 $$('.slider').forEach(slider=>{
  const rail=$('.rail',slider),prev=$('.prev',slider),next=$('.next',slider),progress=$('.progress span',slider),count=$('.count',slider);
  const step=()=>rail.children[1].offsetLeft-rail.children[0].offsetLeft;
  function update(){
   const limit=rail.scrollWidth-rail.clientWidth;
   prev.disabled=rail.scrollLeft<2;next.disabled=rail.scrollLeft>=limit-2;
   if(progress)progress.style.width=(rail.scrollLeft+rail.clientWidth)/rail.scrollWidth*100+'%';
   if(count)count.textContent=String(Math.round(rail.scrollLeft/step())+1).padStart(2,'0')+' / 06';
  }
  function move(n){rail.scrollBy({left:step()*n,behavior:reduced.matches?'instant':'smooth'})}
  prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  rail.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(update).observe(rail);update();
 });
 if('IntersectionObserver' in window&&!reduced.matches){
  const reveal=new IntersectionObserver(items=>items.forEach(({isIntersecting,target})=>{
   if(isIntersecting){target.classList.add('revealing');reveal.unobserve(target)}
  }),{threshold:.12});
  $$('.reveal').forEach(el=>reveal.observe(el));
 }
 const form=$('#analysisForm'),error=$('#error');
 form.addEventListener('input',()=>error.hidden=true);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const fields=$$('input,select',form);
  const name=fields[0].value.trim(),phone=fields[1].value.trim(),digits=phone.replace(/\D/g,'');
  if(name.length<2||!/^\+?[0-9\s().-]+$/.test(phone)||digits.length<(text.locale==='pt-BR'?10:7)||digits.length>15){
   error.hidden=false;fields[name.length<2?0:1].focus();return;
  }
  error.hidden=true;
  const lines=fields.map((field,i)=>{
   if(!field.value.trim())return '';
   const value=field.tagName==='SELECT'?field.selectedOptions[0].textContent:field.value.trim();
   return text.labels[i].split('(')[0].replace('*','').trim()+': '+value;
  }).filter(Boolean);
  window.open(waLink(text.message+'\n\n'+lines.join('\n')),'_blank','noopener,noreferrer');
 });
}
