var WA="https://wa.me/628979563274?text=Halo%20Admin%20Gabin!%20Saya%20mau%20tanya%20soal%20menu%20dan%20promo%2C%20ya%20%F0%9F%98%8A";
var WA_NUMBER="628979563274";
var PRICE="Rp 15.000";
function orderLink(n){return "https://wa.me/"+WA_NUMBER+"?text="+encodeURIComponent("Halo Admin Gabin! Saya mau pre order "+n+" ("+PRICE+"). Bisa dibantu ya \uD83D\uDE0A")}
var FL=[{n:"Es Teler",k:"ES TELER.png",d:"Biskuit renyah dengan es krim rasa es teler yang segar dan manis."},{n:"Es Doger",k:"ES DOGER.png",d:"Perpaduan es krim rasa es doger yang creamy dengan gabin renyah."},{n:"Martabak",k:"MARTABAK.png",d:"Manisnya martabak manis dalam sentuhan gabin dan es krim lembut."},{n:"Klepon",k:"KLEPON.png"},{n:"Jasuke",k:"JASUKE.png",d:"Jagung, susu, keju: kombinasi jajanan favorit dalam satu gigitan."}];
var BS=["Es Doger","Martabak","Jasuke"];
function src(k){return "img/"+encodeURIComponent(k)}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
var fl=document.getElementById("flavors");
FL.forEach(function(f){var d=document.createElement("div");d.className="glass card";
 d.innerHTML='<img src="'+src(f.k)+'" alt="'+f.n+'"><h3>'+f.n+'</h3><p class="price">'+PRICE+'</p><a class="btn sm" target="_blank" rel="noopener" href="'+orderLink(f.n)+'">Pesan</a>';fl.appendChild(d)});
var rating=0,sw=document.getElementById("stars");
function drawStars(){sw.innerHTML="";for(var i=1;i<=5;i++){(function(i){var b=document.createElement("button");b.textContent="★";b.setAttribute("aria-label",i+" bintang");if(i<=rating)b.className="on";b.onclick=function(){rating=i;drawStars()};sw.appendChild(b)})(i)}}
drawStars();
// === REVIEW -> GOOGLE SHEETS ===
// Tempel URL Web App Apps Script (berakhiran /exec) di bawah ini:
var REVIEW_ENDPOINT="https://script.google.com/macros/s/AKfycbwii0Y7KfiorCPt15qBiegeF_dXk4BFyk93lZ59qbNuKHbYDeb5Xe66xg4JR1GN1qNz/exec";
var REVIEW_KEY="gabin_reviews",LAST_KEY="gabin_last_send";
function loadReviews(){try{var a=JSON.parse(store(REVIEW_KEY));return Array.isArray(a)?a:[]}catch(e){return[]}}
function drawReviews(){var box=document.getElementById("reviewList");box.innerHTML="";
 loadReviews().forEach(function(r){var d=document.createElement("div");d.className="glass rcard";
  var nm=document.createElement("b");nm.textContent=r.nama;
  var st=document.createElement("div");st.className="rs";st.textContent="\u2605".repeat(r.bintang)+"\u2606".repeat(5-r.bintang);
  d.appendChild(nm);d.appendChild(st);
  if(r.komentar){var p=document.createElement("p");p.textContent="\u201c"+r.komentar+"\u201d";d.appendChild(p)}
  box.appendChild(d)})}
drawReviews();
document.getElementById("sendRate").onclick=function(){var n=document.getElementById("rateNote"),btn=this;
 var nama=document.getElementById("reviewer").value.trim().slice(0,30);
 var c=document.getElementById("comment").value.trim().slice(0,300);
 if(!rating){n.textContent="Pilih bintang dulu ya.";return}
 if(!nama){n.textContent="Isi nama panggilanmu dulu ya.";return}
 if(REVIEW_ENDPOINT.indexOf("https://script.google.com/")!==0){n.textContent="Review belum tersambung ke Google Sheets.";return}
 var last=parseInt(store(LAST_KEY)||"0",10);
 if(Date.now()-last<30000){n.textContent="Tunggu sebentar sebelum kirim lagi ya.";return}
 var data={nama:nama,bintang:rating,komentar:c};
 btn.disabled=true;n.textContent="Mengirim...";
 fetch(REVIEW_ENDPOINT,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(data)})
 .then(function(){
  var list=loadReviews();list.unshift(data);store(REVIEW_KEY,JSON.stringify(list.slice(0,20)));store(LAST_KEY,String(Date.now()));
  drawReviews();n.textContent="Terima kasih atas reviewnya! \u2764\ufe0f";rating=0;drawStars();
  document.getElementById("reviewer").value="";document.getElementById("comment").value=""})
 .catch(function(){n.textContent="Gagal mengirim, coba lagi ya."})
 .then(function(){btn.disabled=false})};
// === VOTE (dihitung di Google Sheets, sama untuk semua device) ===
var votes=[0,0],VOTE_KEY="gabin_myvote";
function drawVotes(){var t=votes[0]+votes[1];[0,1].forEach(function(i){
  var p=t?Math.round(votes[i]/t*100):50;
  document.getElementById("p"+i).textContent=p+"% \u00b7 "+votes[i]+" suara";
  document.getElementById("b"+i).style.width=p+"%"})}
function loadVotes(){
 if(REVIEW_ENDPOINT.indexOf("https://script.google.com/")!==0)return;
 fetch(REVIEW_ENDPOINT).then(function(r){return r.json()}).then(function(d){
  if(d&&d.votes&&d.votes.length===2){votes=[Number(d.votes[0])||0,Number(d.votes[1])||0];drawVotes()}}).catch(function(){})}
drawVotes();loadVotes();
if(store(VOTE_KEY)!==null)document.getElementById("voteNote").textContent="Terima kasih sudah memilih!";
document.querySelectorAll("[data-v]").forEach(function(b){b.onclick=function(){var n=document.getElementById("voteNote"),i=parseInt(b.dataset.v,10);
 if(store(VOTE_KEY)!==null){n.textContent="Kamu sudah memilih.";return}
 if(REVIEW_ENDPOINT.indexOf("https://script.google.com/")!==0){n.textContent="Vote belum tersambung ke Google Sheets.";return}
 n.textContent="Mengirim...";
 fetch(REVIEW_ENDPOINT,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({type:"vote",pilihan:i})})
 .then(function(){store(VOTE_KEY,String(i));votes[i]++;drawVotes();n.textContent="Terima kasih sudah memilih!";setTimeout(loadVotes,2500)})
 .catch(function(){n.textContent="Gagal mengirim, coba lagi ya."})}});
var bg=document.getElementById("burger"),lk=document.getElementById("links");
bg.onclick=function(){var o=lk.classList.toggle("open");bg.setAttribute("aria-expanded",o)};
lk.addEventListener("click",function(e){if(e.target.tagName==="A"){lk.classList.remove("open");bg.setAttribute("aria-expanded","false")}});

// === BEST SELLER SLIDER ===
(function(){
 var track=document.getElementById("track"),dots=document.getElementById("dots"),slides=[];
 BS.forEach(function(name,i){var f=FL.filter(function(x){return x.n===name})[0];
  var s=document.createElement("article");s.className="slide"+(i===0?" active":"");s.setAttribute("aria-label",(i+1)+" dari "+BS.length);
  s.innerHTML='<img src="'+src(f.k)+'" alt="'+f.n+'"><div><span class="tag">Best Seller</span><h2>'+f.n+'</h2><p class="lead">'+f.d+' Hanya '+PRICE+'.</p><a class="btn sm" target="_blank" rel="noopener" href="'+orderLink(f.n)+'">Pesan sekarang</a></div>';
  track.appendChild(s);slides.push(s);
  var d=document.createElement("button");d.setAttribute("aria-label","Ke slide "+(i+1));d.onclick=function(){go(i)};dots.appendChild(d)});
 var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches,raf=0,shown=-1;
 function cur(){return Math.max(0,Math.min(slides.length-1,Math.round(track.scrollLeft/track.clientWidth)))}
 function mark(){var c=cur();if(c===shown)return;shown=c;
  slides.forEach(function(s,i){s.classList.toggle("active",i===c)});
  [].forEach.call(dots.children,function(d,i){d.className=i===c?"on":""})}
 track.addEventListener("scroll",mark,{passive:true});mark();
 function halt(){if(raf){cancelAnimationFrame(raf);raf=0;track.style.scrollSnapType=""}}
 function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
 function go(i){i=(i+slides.length)%slides.length;halt();
  var to=i*track.clientWidth,from=track.scrollLeft;
  if(reduce||Math.abs(to-from)<2){track.scrollLeft=to;return}
  var dur=Math.min(1100,650+Math.abs(to-from)/track.clientWidth*120),t0=null;
  track.style.scrollSnapType="none";
  function step(t){if(t0===null)t0=t;var p=Math.min(1,(t-t0)/dur);track.scrollLeft=from+(to-from)*ease(p);
   if(p<1)raf=requestAnimationFrame(step);else{raf=0;track.style.scrollSnapType=""}}
  raf=requestAnimationFrame(step)}
 ["touchstart","wheel","pointerdown"].forEach(function(ev){track.addEventListener(ev,halt,{passive:true})});
 document.getElementById("prev").onclick=function(){go(cur()-1)};
 document.getElementById("next").onclick=function(){go(cur()+1)};
 track.addEventListener("keydown",function(e){if(e.key==="ArrowRight"){e.preventDefault();go(cur()+1)}if(e.key==="ArrowLeft"){e.preventDefault();go(cur()-1)}});
 window.addEventListener("resize",function(){halt();track.scrollLeft=cur()*track.clientWidth});
 var timer=null;
 function play(){if(reduce||timer)return;timer=setInterval(function(){go(cur()+1)},5000)}
 function stop(){clearInterval(timer);timer=null}
 var box=track.parentNode;["mouseenter","focusin","touchstart"].forEach(function(ev){box.addEventListener(ev,stop,{passive:true})});
 ["mouseleave","focusout"].forEach(function(ev){box.addEventListener(ev,play)});
 play();
})();
// === SPARKLE LEMBUT DI BEST SELLER ===
(function(){
 var box=document.getElementById("track").parentNode,sp=document.createElement("div");sp.className="sparkles";sp.setAttribute("aria-hidden","true");
 var cols=["#ff7fae","#f9a8c9","#e84f87","#ffd6e6","#f6c177"];
 var H='<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 4.5 6.4 4.5c2.1 0 3.8 1.2 5.6 3.3 1.8-2.1 3.5-3.3 5.6-3.3 3.7 0 5.5 3.9 4 7.3C19.5 16.4 12 21 12 21z" fill="currentColor"/></svg>';
 for(var i=0;i<14;i++){var e=document.createElement("i"),heart=i%3===0,sz=heart?10+Math.random()*10:8+Math.random()*12;
  if(heart)e.innerHTML=H;else e.className="star";
  e.style.cssText="left:"+(4+Math.random()*92)+"%;top:"+(10+Math.random()*80)+"%;width:"+sz+"px;height:"+sz+"px;color:"+cols[i%cols.length]+";--t:"+(4+Math.random()*3)+"s;--d:"+(Math.random()*5)+"s";
  sp.appendChild(e)}
 box.appendChild(sp)})();
// === LOVE BURST SAAT KLIK ===
(function(){
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 var cols=["#ff7fae","#ff5c9a","#f43f6e","#e11d48","#ff3b5c","#ffa6c6"];
 var HEART='<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 4.5 6.4 4.5c2.1 0 3.8 1.2 5.6 3.3 1.8-2.1 3.5-3.3 5.6-3.3 3.7 0 5.5 3.9 4 7.3C19.5 16.4 12 21 12 21z" fill="currentColor"/></svg>';
 document.addEventListener("click",function(e){
  var n=9;
  for(var i=0;i<n;i++){
   var h=document.createElement("span");h.className="love";h.innerHTML=HEART;
   var a=(Math.PI*2*i/n)+Math.random()*.7,r=40+Math.random()*55,sz=12+Math.random()*16;
   h.style.cssText="left:"+e.clientX+"px;top:"+e.clientY+"px;width:"+sz+"px;height:"+sz+"px;color:"+cols[Math.floor(Math.random()*cols.length)]+
    ";--dx:"+Math.cos(a)*r+"px;--dy:"+(Math.sin(a)*r-30)+"px;--rot:"+(Math.random()*60-30)+"deg;animation-delay:"+(Math.random()*.08)+"s";
   h.addEventListener("animationend",function(){this.remove()});
   document.body.appendChild(h)}
 })
})();
