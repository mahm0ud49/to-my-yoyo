const ids=["home","letter","memories","reasons","gift","giftMessage","final"];let current="home",stack=["home"],en=false;
// Background music stays outside the pages, so it continues while navigating.
const bgMusic=document.getElementById("bgMusic"), musicBtn=document.getElementById("musicBtn");
// Acode's preview server may not support streaming (Range requests), so we load the whole mp3 into memory first.
let musicBlobReady=null;
function prepareMusic(){if(!musicBlobReady){musicBlobReady=fetch("music.mp3").then(r=>{if(!r.ok)throw new Error("http "+r.status);return r.blob()}).then(b=>{bgMusic.src=URL.createObjectURL(new Blob([b],{type:"audio/mpeg"}));bgMusic.load();return true}).catch(()=>false);}return musicBlobReady;}
prepareMusic();
const musicLabel="♫ تشغيل الموسيقى";
function musicFail(e){const c=bgMusic.error?bgMusic.error.code:0;const msg=c===4?"الملف مش لاقيه أو صيغته مش مدعومة":c===3?"الملف تالف أو مش بيتفك":c===2?"مشكلة في تحميل الملف":"مش قادر يشغل ("+((e&&e.name)||"?")+")";musicBtn.textContent=msg;setTimeout(()=>{musicBtn.textContent=musicLabel},4500);}
musicBtn.addEventListener("click",async()=>{try{if(bgMusic.paused){bgMusic.volume=1;bgMusic.muted=false;await prepareMusic();await bgMusic.play();musicBtn.textContent="♫ إيقاف الموسيقى";}else{bgMusic.pause();musicBtn.textContent=musicLabel;}}catch(e){musicFail(e);}});
function makeFloatingHeart(){const h=document.createElement("span");h.className="floating-heart";h.textContent=["♡","♥","❤"][Math.floor(Math.random()*3)];h.style.left=(4+Math.random()*92)+"vw";h.style.setProperty("--drift",(Math.random()*70-35)+"px");h.style.fontSize=(12+Math.random()*12)+"px";h.style.animationDuration=(9+Math.random()*7)+"s";document.body.appendChild(h);setTimeout(()=>h.remove(),17000);}
setInterval(makeFloatingHeart,1450);
function go(id,push=true){document.getElementById(current).classList.remove("active");current=id;document.getElementById(id).classList.add("active");if(push)stack.push(id);window.scrollTo(0,0)}
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
document.querySelectorAll("[data-back]").forEach(b=>b.onclick=()=>{if(stack.length>1)stack.pop();go(stack[stack.length-1],false)});
document.getElementById("env").onclick=()=>{document.getElementById("env").classList.add("open");go("letter")};
function openGift(){go("giftMessage")}
document.getElementById("giftBox").onclick=openGift;document.getElementById("openGift").onclick=openGift;

// Start screen: the story is revealed when she taps the button.
document.getElementById("discoverBtn").addEventListener("click",()=>{
 document.getElementById("storyIntro").style.display="none";
 document.getElementById("siteShell").style.display="block";
 window.scrollTo(0,0);
 // Start the music automatically when she opens the story.
 prepareMusic().then(()=>bgMusic.play()).then(()=>{musicBtn.textContent="♫ إيقاف الموسيقى"}).catch(()=>{});
});
// Soft floating hearts and sparkles on every chapter.
function addAmbient(){const e=document.createElement("span");e.className="float-star";e.textContent=Math.random()>.45?"♡":"✦";e.style.left=(3+Math.random()*94)+"vw";e.style.setProperty("--drift",(Math.random()*55-27)+"px");e.style.fontSize=(10+Math.random()*13)+"px";e.style.animationDuration=(10+Math.random()*8)+"s";document.body.appendChild(e);setTimeout(()=>e.remove(),19000);}
setInterval(addAmbient,1250);
// Typewriter effect for the story messages, once per visit.
const originalGo=go;
go=function(id,push=true){originalGo(id,push);document.querySelectorAll("#"+id+" .typewriter").forEach(el=>{if(el.dataset.typed==="yes")return;const full=el.textContent;el.dataset.typed="yes";el.textContent="";let i=0;function tick(){if(i<full.length){el.textContent+=full.charAt(i++);setTimeout(tick,22);}}tick();});};
// Tap a memory card to enlarge it and read its caption.
const lightbox=document.getElementById("photoLightbox"),lightImg=document.getElementById("lightboxImage"),lightCaption=document.getElementById("lightboxCaption");
document.querySelectorAll(".photo").forEach(card=>card.addEventListener("click",()=>{const img=card.querySelector("img");if(img&&img.src){lightImg.src=img.src;lightImg.style.display="block";}else{lightImg.removeAttribute("src");lightImg.style.display="none";}lightCaption.textContent=card.dataset.caption||"♡";lightbox.classList.add("open");}));
function closeLightbox(){lightbox.classList.remove("open");lightImg.removeAttribute("src");}
document.getElementById("closeLightbox").onclick=closeLightbox;lightbox.addEventListener("click",e=>{if(e.target===lightbox)closeLightbox();});
document.getElementById("secretBtn").addEventListener("click",()=>{const n=document.getElementById("secretNote");n.classList.toggle("hidden");document.getElementById("secretBtn").textContent=n.classList.contains("hidden")?(en?"Open this when you're alone ♡":"افتحي لوحدك ♡"):(en?"A little secret for you ♡":"سر صغير ليكي ♡");});

document.getElementById("lang").onclick=()=>{en=!en;document.documentElement.lang=en?"en":"ar";document.documentElement.dir=en?"ltr":"rtl";document.getElementById("lang").textContent=en?"العربية":"English";document.querySelectorAll("[data-ar]").forEach(el=>{el.textContent=(en?el.dataset.en:el.dataset.ar).replace(/\\n/g,"\n")})};

// Three little reasons, revealed like tiny love notes.
const reasons=[
 {ar:["ابتسامتك","لأنها بتعرف تغيّر شكل يوم كامل من غير ما تحاول.","♡"],en:["Your smile","Because it can turn an ordinary day into a beautiful one without even trying.","♡"]},
 {ar:[" طريقتك","في تفاصيل صغيرة بتعمليها من غير ما تاخدي بالك، وبتفضل في بالي وبتفرحني اووووي.","✧"],en:["The way you are","The little things you do without noticing… they stay with me.","✧"]},
 {ar:["وجودك","مش لازم تعملي حاجة مخصوص؛ وجودك لوحده كفاية يخلّي الدنيا أحنّ واحلي يروووحي.","∞"],en:["Simply having you","You don't have to do anything special. Your presence alone makes life softer.","∞"]}
];
let reasonIndex=0;
function paintReason(){
 const r=reasons[reasonIndex][en?"en":"ar"];
 const card=document.getElementById("reasonCard");
 card.style.animation="none";void card.offsetWidth;card.style.animation="";
 document.getElementById("reasonNumber").textContent=String(reasonIndex+1).padStart(2,"0")+" / 03";
 document.getElementById("reasonSymbol").textContent=r[2];
 document.getElementById("reasonTitle").textContent=r[0];
 document.getElementById("reasonText").textContent=r[1];
 document.getElementById("reasonHint").textContent=reasonIndex===2?(en?"That's all… for now ♡":"دول 3 بس… ولسه الكلام كتير ♡"):(en?"Two more little notes are waiting":"لسه فيه "+(2-reasonIndex)+" حاجات مستخبيين ليكي");
 document.getElementById("nextReason").textContent=reasonIndex===2?(en?"Read them again ♡":"اقريهم تاني ♡"):(en?"And the next one? ♡":"واللي بعدها؟ ♡");
}
document.getElementById("nextReason").addEventListener("click",()=>{reasonIndex=(reasonIndex+1)%reasons.length;paintReason();});
const oldLang=document.getElementById("lang").onclick;
document.getElementById("lang").addEventListener("click",()=>paintReason());
paintReason();
// A tiny sparkle burst when she taps anywhere.
document.addEventListener("click",e=>{
 if(e.target.closest("button,.photo,.env,.gift")) {
  for(let i=0;i<5;i++){const sp=document.createElement("span");sp.className="spark";sp.textContent=i%2?"✦":"♡";sp.style.left=e.clientX+"px";sp.style.top=e.clientY+"px";sp.style.setProperty("--sx",(Math.random()*90-45)+"px");sp.style.setProperty("--sy",(Math.random()*-85-15)+"px");document.body.appendChild(sp);setTimeout(()=>sp.remove(),850);}
 }
});
