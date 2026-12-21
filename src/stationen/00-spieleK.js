/* ---------- Station 6 neu (seit 21.12.2026): Spiele, die man nicht durchklicken kann ----------
   Anlass: Talib 21.12.2026 – Station 6 alt war nach 10–15 Min. fertig, zu viel Text, Kinder haben mit bis zu 46 Fehlklicks
   pro Teil durchgeklickt, und bei den Link-/Adress-Teilen war nicht klar, wo man klicken soll.
   Regeln für alle Spiele hier:
   - Klickziele sieht man ohne Lesen (gestrichelter Rahmen, Hand-Zeiger, „Tippen“-Marke).
   - Falsch beantwortete Runden kommen hinten noch einmal (nmListe/nmDazu). Raten kostet also Zeit, nicht nur Punkte.
   - Kurze Texte: eine Zeile pro Nachricht, Gründe als 2–4 Wörter direkt an der Stelle.
   Spielarten: stellenJagd, adressCheck, linkLupe, phishAngeln, spamFilter, bildFaelscher. */

/* ===== Nochmal-Stapel: falsche Runde kommt am Ende noch einmal (je Runde höchstens einmal, insgesamt höchstens so viele wie Runden) ===== */
const nmListe=(basis,d)=>{d.nm=d.nm||[];return[...basis,...d.nm.map(k=>basis[k])]};
function nmDazu(liste,basis,d,pos,ctx,el){d.nm=d.nm||[];d.nmp=d.nmp||[];
  if(d.nmp.includes(pos)||d.nm.length>=basis.length)return false;
  d.nmp.push(pos);const k=pos<basis.length?pos:d.nm[pos-basis.length];d.nm.push(k);liste.push(basis[k]);ctx.speichern();
  if(el){const dt=el.querySelector(".lp-dots");if(dt)dt.outerHTML=lpDots(pos,liste.length);
    const s=el.querySelector("#oss");if(s){const b=document.createElement("div");b.className="f6-nochmal";b.innerHTML="<b>+1</b> Die kommt später noch mal";s.append(b);setTimeout(()=>b.remove(),2200)}}
  return true}

/* Fehlversuche als Punkte (sichtbar, damit Raten sich nicht lohnt): zu viele → Spiel fängt von vorn an */
const f6Versuche=(n,max)=>`<span class="f6-fv" title="Fehlversuche">${Array.from({length:max},(_,k)=>`<i class="${k<n?"weg":""}"></i>`).join("")}</span>`;
function f6VonVorn(el,neu){const s=el.querySelector("#oss");if(!s)return neu();const b=document.createElement("div");b.className="f6-vonvorn";
  b.innerHTML="<b>Zu viel geraten!</b><span>Noch mal von vorn. Lies genau.</span>";s.append(b);setTimeout(neu,1800)}

/* ===== A. Stellen-Jagd: Nachricht Zeile für Zeile, jede Zeile ist sichtbar antippbar ===== */
const F6_SKIN={mail:["E-Mail","#4a8fe6"],chat:["WhatsApp","#19b48f"],sms:["SMS","#6b7390"],spiel:["Spiel-Chat","#7a5af5"],popup:["Browser","#c23b2e"],insta:["Insta","#d6457a"]};
function stellenJagd({titel,punkte=15,merke,auftrag,skin="mail",von="Unbekannt",zeilen,art="Fake"}){return{titel,punkte,merke,auftrag,art,zeige(el,ctx){
  const d=ctx.daten.lp||(ctx.daten.lp={});d.an=d.an||[];d.nein=d.nein||[];
  const ziel=zeilen.filter(z=>z[1]).length,[sname,farbe]=F6_SKIN[skin]||F6_SKIN.mail,FV=leicht()?4:3;   // FV: erlaubte Fehlgriffe, danach von vorn
  const zeile=([t,b,g],i)=>`<button class="f6-z${d.an.includes(i)?" rot":""}${d.nein.includes(i)?" ok":""}" data-i="${i}"><span class="f6-zt">${t}</span>${d.an.includes(i)?`<em>${g}</em>`:""}</button>`;
  const flaggen=()=>Array.from({length:ziel},(_,k)=>`<i class="${k<d.an.length?"an":""}"></i>`).join("");
  el.innerHTML=laptop(`<div class="kb-feld f6-sj"><div class="f6-msg" style="--wf:${farbe}"><div class="f6-kopf"><b>${sname}</b><span>von ${esc(von)}</span></div>
      <div class="f6-zeilen">${zeilen.map(zeile).join("")}</div></div>
    <div class="f6-zaehler"><small>Verdächtig</small><div class="f6-fl">${flaggen()}</div><b id="sjz">${d.an.length} / ${ziel}</b>${f6Versuche(d.nein.length,FV)}</div></div>`,{leiste:"Stellen-Jagd"});
  if(d.an.length>=ziel)tfFertig(el,"Alles entlarvt!");
  const fx=lpFx(el);
  el.querySelectorAll(".f6-z").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(d.an.includes(i)||d.nein.includes(i)||d.an.length>=ziel)return;
    if(zeilen[i][1]){d.an.push(i);ctx.speichern();b.classList.add("rot");b.insertAdjacentHTML("beforeend",`<em>${zeilen[i][2]}</em>`);fx.popAn(b,"Erwischt!","#c23b2e",0,-20);
      el.querySelector(".f6-fl").innerHTML=flaggen();el.querySelector("#sjz").textContent=`${d.an.length} / ${ziel}`;
      if(d.an.length>=ziel){setTimeout(()=>tfFertig(el,"Alles entlarvt!"),700);ctx.geschafft(punkte)}}
    else{d.nein.push(i);ctx.fehler();b.classList.add("ok");fx.nein(b,"Das ist normal");
      if(d.nein.length>FV){d.an=[];d.nein=[];ctx.speichern();f6VonVorn(el,()=>this.zeige(el,ctx))}else{ctx.speichern();el.querySelector(".f6-fv").outerHTML=f6Versuche(d.nein.length,FV)}}});
  ctx.fertig=()=>d.an.length>=ziel;ctx.pruefer=()=>{if(d.an.length>=ziel){ctx.geschafft(punkte);return true}meldung(el,false,`Finde alle ${ziel} verdächtigen Zeilen.`);return false};
  ctx.loesung=()=>{d.an=zeilen.map((z,i)=>z[1]?i:-1).filter(i=>i>=0);ctx.speichern();this.zeige(el,ctx)};
}}}

/* ===== B. Adress-Check: oben die echte Adresse, unten die Adresszeile in großen Teilen. Den falschen Teil antippen – oder „Gleich“ ===== */
/* Runde: [teile der gezeigten Adresse], "echte Adresse", Index des falschen Teils (-1 = echt), "Grund (kurz)" */
function adressCheck({titel,punkte=15,merke,auftrag,runden:R_,art="Fake"}){return{titel,punkte,merke,auftrag,art,zeige(el,ctx){
  const basis=weniger(R_,.67,3),d=ctx.daten.lp||(ctx.daten.lp={});d.r=d.r||0;const runden=nmListe(basis,d);let warte=false;
  const fertig=()=>d.r>=runden.length;
  const zeichne=()=>{const [teile,echt]=runden[d.r]||[[],""];
    el.innerHTML=laptop(`<div class="kb-feld f6-ac">${fertig()?"":`<div class="f6-echt"><small>So heißt die echte Seite</small><b>${esc(echt)}</b></div>
      <div class="f6-pfeil" aria-hidden="true"></div>
      <div class="f6-bar"><small>Das steht in der Adresszeile</small><div class="f6-teile">${teile.map((t,i)=>`<button class="f6-t" data-i="${i}">${esc(t)}</button>`).join("")}</div></div>
      <div class="f6-acwahl"><button class="f6-gleich" id="acg">Alles gleich – echt</button></div><div class="f6-grund" id="acgr"></div>`}</div>`,
      {leiste:"Adress-Check",fort:[d.r,runden.length]});
    if(fertig()){tfFertig(el,"Adress-Profi!");return}
    const [,,falsch,grund]=runden[d.r],fx=lpFx(el);
    const richtig=(e,t)=>{warte=true;el.querySelector("#acgr").innerHTML=grund;el.querySelector("#acgr").classList.add(falsch<0?"gut":"schlecht");fx.jubel(e,t);
      setTimeout(()=>{d.r++;ctx.speichern();warte=false;zeichne();if(fertig())ctx.geschafft(punkte)},1900)};
    const daneben=(e,t)=>{ctx.fehler();fx.nein(e,t);nmDazu(runden,basis,d,d.r,ctx,el)};
    el.querySelectorAll(".f6-t").forEach(b=>b.onclick=()=>{if(warte)return;const i=+b.dataset.i;
      if(i===falsch){b.classList.add("falsch");richtig(b,"Erwischt!")}else daneben(b,falsch<0?"Das ist gleich":"Der Teil stimmt")});
    el.querySelector("#acg").onclick=e=>{if(warte)return;if(falsch<0){el.querySelector(".f6-teile").classList.add("echt");richtig(e.currentTarget,"Echt!")}else daneben(e.currentTarget,"Schau genau!")}};
  zeichne();
  ctx.fertig=()=>fertig();ctx.pruefer=()=>{if(fertig()){ctx.geschafft(punkte);return true}meldung(el,false,"Prüf zuerst alle Adressen.");return false};
  ctx.loesung=()=>{d.r=runden.length;zeichne()};
}}}

/* ===== C. Link-Lupe: Der Link-Text kann lügen. Mit der Maus drüberfahren (iPad: antippen) zeigt unten das echte Ziel. Erst dann entscheiden. ===== */
/* Runde: ["Absender", "Nachricht (kurz)", "Link-Text", "echtes Ziel", sicher?, "Grund"] */
function linkLupe({titel,punkte=15,merke,auftrag,runden:R_,art="Maus"}){return{titel,punkte,merke,auftrag,art,zeige(el,ctx){
  const basis=weniger(R_,.67,3),d=ctx.daten.lp||(ctx.daten.lp={});d.r=d.r||0;const runden=nmListe(basis,d);let warte=false,gesehen=false;
  const fertig=()=>d.r>=runden.length;
  const zeichne=()=>{gesehen=false;const [von,text,ltext]=runden[d.r]||[];
    el.innerHTML=laptop(`<div class="kb-feld f6-ll">${fertig()?"":lpFenster(von,"",`<div class="f6-llmsg"><p>${text}</p><a class="f6-link" id="lll" href="#" draggable="false">${esc(ltext)}</a></div>
        <div class="f6-status" id="lls"><span class="f6-lupe" aria-hidden="true"></span><span>Fahr mit der Maus über den blauen Link.</span></div>`,{cls:"auf f6-llfenster",farbe:"#4a8fe6"})}
      ${fertig()?"":`<div class="f6-llwahl"><button class="f6-w gut" data-w="1" disabled>Sicher</button><button class="f6-w boese" data-w="0" disabled>Falle</button></div><div class="f6-grund" id="llg"></div>`}</div>`,
      {leiste:"Link-Lupe",fort:[d.r,runden.length]});
    if(fertig()){tfFertig(el,"Link-Profi!");return}
    const [,,,ziel,sicher,grund]=runden[d.r],fx=lpFx(el),L=el.querySelector("#lll"),S=el.querySelector("#lls");
    const zeig=()=>{if(gesehen)return;gesehen=true;S.classList.add("an");S.innerHTML=`<span class="f6-lupe" aria-hidden="true"></span><span>Der Link führt zu: <b>${esc(ziel)}</b></span>`;
      el.querySelectorAll(".f6-w").forEach(b=>b.disabled=false);el.querySelector(".f6-llwahl").classList.add("frei")};
    L.addEventListener("pointerenter",zeig);L.addEventListener("pointerdown",zeig);
    L.onclick=e=>{e.preventDefault();if(e.pointerType==="mouse"||e.detail&&!matchMedia("(pointer:coarse)").matches){fx.popAn(L,"Nicht klicken – nur drüberfahren!","#c23b2e");fx.wackel(L)}zeig()};
    el.querySelector(".f6-llwahl").onclick=e=>{if(!gesehen&&!warte){fx.popAn(L,"Erst über den Link fahren!","#d98a00");fx.hopp(L)}};
    el.querySelectorAll(".f6-w").forEach(b=>b.onclick=e=>{e.stopPropagation();if(warte||!gesehen)return;const w=b.dataset.w==="1";
      if(w===sicher){warte=true;const g=el.querySelector("#llg");g.innerHTML=grund;g.classList.add(sicher?"gut":"schlecht");fx.jubel(b,sicher?"Sicher!":"Falle erkannt!");
        setTimeout(()=>{d.r++;ctx.speichern();warte=false;zeichne();if(fertig())ctx.geschafft(punkte)},2000)}
      else{ctx.fehler();fx.nein(b,sicher?"Schau aufs Ziel!":"Lies das Ziel genau!");nmDazu(runden,basis,d,d.r,ctx,el)}})};
  zeichne();
  ctx.fertig=()=>fertig();ctx.pruefer=()=>{if(fertig()){ctx.geschafft(punkte);return true}meldung(el,false,"Prüf zuerst alle Links.");return false};
  ctx.loesung=()=>{d.r=runden.length;zeichne()};
}}}

/* ===== D. Phishing-Angeln: Du bist der Fisch. Wörter sinken herab – friss die harmlosen, aber an den Betrüger-Wörtern hängt ein Haken! ===== */
const F6_FISCH='<svg viewBox="0 0 80 50" aria-hidden="true"><path d="M8 25 L0 10 L0 40Z" fill="#ff9f43"/><ellipse cx="40" cy="25" rx="32" ry="20" fill="#ffb347"/><path d="M30 8 Q40 -2 50 8" fill="#ff9f43"/><circle cx="58" cy="19" r="5" fill="#fff"/><circle cx="59.5" cy="19" r="2.6" fill="#1f2340"/><path d="M66 30 Q70 32 66 34" stroke="#1f2340" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M28 16 Q34 25 28 34 M38 14 Q44 25 38 36" stroke="#ff8a1f" stroke-width="2" fill="none"/></svg>';
const F6_HAKEN='<svg viewBox="0 0 30 46" aria-hidden="true"><path d="M15 0 V30 Q15 42 6 40 Q0 38 2 31" stroke="#6b7390" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M2 31 L7 35" stroke="#6b7390" stroke-width="3.5" stroke-linecap="round"/></svg>';
function phishAngeln({titel,punkte=15,merke,auftrag,gut,boese,ziel:Z_=12,tempo=1,art="Maus"}){return{titel,punkte,merke,auftrag,art,bremse:false,zeige(el,ctx){
  const ziel=leicht()?Math.ceil(Z_*.6):Z_,d=ctx.daten.lp||(ctx.daten.lp={});d.n=d.n||0;d.f=d.f||0;let aus=false,tim=0,raf=0,x=.5,nr=0,letzt=0;
  el.innerHTML=laptop(`<div class="kb-feld f6-pa"><div class="f6-meer" id="pam"><div class="f6-zahl"><span>Futter</span><b id="paz">${Math.min(d.n,ziel)} / ${ziel}</b></div><div class="f6-fisch" id="paf">${F6_FISCH}</div></div></div>`,{leiste:"Phishing-Angeln"});
  const M=el.querySelector("#pam"),F=el.querySelector("#paf"),fx=lpFx(el),dinge=[];
  if(d.n>=ziel){M.innerHTML='<div class="f6-zahl"><b>Satt!</b></div>';tfFertig(el,"Satt und sicher!");return}
  const setzeX=nx=>{x=Math.max(.06,Math.min(.94,nx));F.style.left=(x*100)+"%"};setzeX(.5);
  M.addEventListener("pointermove",e=>{const r=M.getBoundingClientRect();setzeX((e.clientX-r.left)/r.width)});
  M.addEventListener("pointerdown",e=>{const r=M.getBoundingClientRect();setzeX((e.clientX-r.left)/r.width)});
  const taste=e=>{if(e.key==="ArrowLeft"){setzeX(x-.07);e.preventDefault()}if(e.key==="ArrowRight"){setzeX(x+.07);e.preventDefault()}};document.addEventListener("keydown",taste);
  const neu=()=>{if(aus)return;const b=nr++%5===1||nr%5===3,w=lpZuf(b?boese:gut),e=document.createElement("div");e.className="f6-ding";
    e.innerHTML=`<span class="f6-schnur"></span><b>${esc(w)}</b>`;const px=.1+Math.random()*.8;e.style.left=(px*100)+"%";M.append(e);
    dinge.push({e,x:px,y:-.15,b,v:(.0016+Math.min(d.n,10)*.00012)*tempo,weg:false})};
  const takt=()=>{if(aus)return;neu();tim=setTimeout(takt,Math.max(900,1700-d.n*50)/tempo)};
  const schritt=t=>{if(aus)return;const dt=Math.min(40,t-(letzt||t));letzt=t;
    for(const o of dinge){if(o.weg)continue;o.y+=o.v*dt/16;o.e.style.top=(o.y*100)+"%";
      if(o.y>.72&&o.y<.9&&Math.abs(o.x-x)<.085){o.weg=true;
        if(o.b){d.f++;d.n=Math.max(0,d.n-2);ctx.speichern();ctx.fehler("tempo");o.e.classList.add("haken");o.e.insertAdjacentHTML("afterbegin",`<i class="f6-hk">${F6_HAKEN}</i>`);
          F.classList.remove("gepackt");void F.offsetWidth;F.classList.add("gepackt");fx.popAn(F,"Am Haken! −2","#c23b2e",0,-40);setTimeout(()=>o.e.remove(),900)}
        else{d.n++;ctx.speichern();o.e.classList.add("gefressen");fx.popAn(F,lpZuf(["Mampf!","Lecker!","Happs!"]),"#0f7a5f",0,-40);setTimeout(()=>o.e.remove(),300)}
        el.querySelector("#paz").textContent=`${Math.min(d.n,ziel)} / ${ziel}`;
        if(d.n>=ziel){ende();ctx.geschafft(Math.max(Math.ceil(punkte/2),punkte-d.f));return}}
      else if(o.y>1.05){o.weg=true;if(o.b)o.e.remove();else{o.e.classList.add("vorbei");setTimeout(()=>o.e.remove(),300)}}}
    raf=requestAnimationFrame(schritt)};
  const ende=()=>{aus=true;clearTimeout(tim);cancelAnimationFrame(raf);document.removeEventListener("keydown",taste);dinge.forEach(o=>o.e.remove());tfFertig(el,"Satt und sicher!")};
  ctx.beimVerlassen(()=>{aus=true;clearTimeout(tim);cancelAnimationFrame(raf);document.removeEventListener("keydown",taste)});
  tim=setTimeout(takt,600);raf=requestAnimationFrame(schritt);
  ctx.fertig=()=>d.n>=ziel;ctx.pruefer=()=>{if(d.n>=ziel){ctx.geschafft(Math.max(Math.ceil(punkte/2),punkte-d.f));return true}meldung(el,false,"Friss die harmlosen Wörter, bis der Zähler voll ist.");return false};
  ctx.loesung=()=>{d.n=ziel;ende()};
}}}

/* ===== E. Spam-Filter bauen: Regeln wählen, Filter starten, Mails fliegen in Posteingang oder Spam. Alle Spam fangen, keine echte verlieren. ===== */
/* mails: [["Betreff", spam?]], woerter: Wörter zur Auswahl */
function spamFilter({titel,punkte=15,merke,auftrag,mails,woerter,art="Programm"}){return{titel,punkte,merke,auftrag,art,zeige(el,ctx){
  const d=ctx.daten.lp||(ctx.daten.lp={});d.an=d.an||[];let laeuft=false;
  const istSpam=m=>d.an.some(k=>m[0].toLowerCase().includes(woerter[k].toLowerCase()));
  const nSpam=mails.filter(m=>m[1]).length;
  const zeichne=()=>{el.innerHTML=laptop(`<div class="kb-feld f6-sf"><div class="f6-regel"><b>Dein Filter</b><small>Diese Wörter verraten Spam:</small>
        <div class="f6-chips">${woerter.map((w,k)=>`<button class="f6-chip${d.an.includes(k)?" an":""}" data-k="${k}">${esc(w)}</button>`).join("")}</div>
        <button class="btn f6-start" id="sfs"${d.ok?" disabled":""}>Filter starten</button></div>
      <div class="f6-faecher"><div class="f6-fach" id="sfe"><b>Posteingang</b><div class="f6-liste"></div></div><div class="f6-fach spam" id="sfp"><b>Spam</b><div class="f6-liste"></div></div></div>
      <div class="f6-sferg" id="sfr"></div></div>`,{leiste:"Spam-Filter"});
    if(d.ok){verteilen(false);tfFertig(el,"Filter läuft!");return}
    el.querySelector("#sfe .f6-liste").innerHTML=mails.map(m=>`<div class="f6-mail">${esc(m[0])}</div>`).join("");   // vorher alle Mails im Posteingang zeigen
    el.querySelectorAll(".f6-chip").forEach(b=>b.onclick=()=>{if(laeuft)return;const k=+b.dataset.k;d.an=d.an.includes(k)?d.an.filter(x=>x!==k):[...d.an,k];ctx.speichern();b.classList.toggle("an")});
    el.querySelector("#sfs").onclick=()=>{if(laeuft)return;if(!d.an.length){lpFx(el).nein(el.querySelector("#sfs"),"Wähl erst Wörter!");return}verteilen(true)}};
  const verteilen=anim=>{laeuft=true;const E=el.querySelector("#sfe .f6-liste"),P=el.querySelector("#sfp .f6-liste");E.innerHTML=P.innerHTML="";el.querySelector("#sfr").innerHTML="";
    el.querySelectorAll(".f6-chip").forEach(b=>b.disabled=true);
    mails.forEach((m,k)=>setTimeout(()=>{const s=istSpam(m),z=document.createElement("div");z.className="f6-mail"+(anim?" flieg":"")+(s&&!m[1]?" falsch":"")+(!s&&m[1]?" durch":"");z.textContent=m[0];(s?P:E).append(z);
      if(k===mails.length-1)setTimeout(()=>auswerten(anim),anim?350:0)},anim?k*230:0))};
  const auswerten=anim=>{laeuft=false;const fx=lpFx(el),gefangen=mails.filter(m=>m[1]&&istSpam(m)).length,verloren=mails.filter(m=>!m[1]&&istSpam(m)).length,r=el.querySelector("#sfr");
    r.innerHTML=`<span class="${gefangen===nSpam?"gut":"schlecht"}">Spam gefangen: <b>${gefangen} / ${nSpam}</b></span><span class="${verloren?"schlecht":"gut"}">Echte Mails im Spam: <b>${verloren}</b></span>`;
    if(!anim)return;
    if(gefangen===nSpam&&!verloren){d.ok=true;ctx.speichern();fx.banner("Perfekter Filter!");setTimeout(()=>tfFertig(el,"Filter läuft!"),600);ctx.geschafft(punkte)}
    else{ctx.fehler();fx.nein(r,verloren?"Echte Mail im Spam!":"Spam ist durchgerutscht!");el.querySelectorAll(".f6-chip").forEach(b=>b.disabled=false);
      agentSag(verloren?"Ein Wort fängt auch echte Mails. Welches?":"Schau die Mail an, die durchgerutscht ist.","oops")}};
  zeichne();
  ctx.fertig=()=>!!d.ok;ctx.pruefer=()=>{if(d.ok){ctx.geschafft(punkte);return true}meldung(el,false,"Bau einen Filter, der alle Spam-Mails fängt und keine echte.");return false};
  ctx.loesung=()=>{d.an=woerter.map((w,k)=>k).filter(k=>mails.some(m=>m[1]&&m[0].toLowerCase().includes(woerter[k].toLowerCase()))&&!mails.some(m=>!m[1]&&m[0].toLowerCase().includes(woerter[k].toLowerCase())));d.ok=true;ctx.speichern();zeichne()};
}}}

/* ===== F. Bild-Fälscher: Original und gefälschtes Foto nebeneinander. Finde die Änderungen im Fake. ===== */
const F6_SZENEN={
  rhein:{titel:"HAI IM RHEIN!!! Sofort teilen!!!",
    bild:f=>`<rect width="300" height="200" fill="${f?"#7ec8f0":"#a9d8f5"}"/><circle cx="${f?250:250}" cy="38" r="20" fill="#ffd54a"/>${f?'<circle cx="60" cy="40" r="14" fill="#ffd54a"/>':""}
      <path d="M0 120 Q150 104 300 120 V200 H0Z" fill="#3d8fd6"/><path d="M0 150 Q150 140 300 150" stroke="#9fd0f5" stroke-width="3" fill="none"/>
      <rect x="20" y="78" width="${f?200:260}" height="10" fill="#8a6f5a"/><rect x="40" y="88" width="8" height="34" fill="#8a6f5a"/><rect x="${f?170:250}" y="88" width="8" height="34" fill="#8a6f5a"/>
      <path d="M200 170 l16 -6 h40 l10 6Z" fill="#fff"/><rect x="222" y="150" width="4" height="16" fill="#555"/><path d="M226 150 l18 8 h-18Z" fill="${f?"#3a3a3a":"#ff6b5e"}"/>
      ${f?'<path d="M95 165 L118 128 L130 165Z" fill="#59606f"/><path d="M95 165 Q112 160 130 165" stroke="#2a6db3" stroke-width="3" fill="none"/>':""}
      <circle cx="40" cy="108" r="10" fill="#2f9e5b"/><rect x="38" y="112" width="4" height="10" fill="#6b4f3a"/>`,
    stellen:[[112,150,"Haifisch-Flosse eingefügt"],[60,40,"Zweite Sonne"],[200,100,"Brücke gekürzt"],[235,155,"Fahne umgefärbt"]]},
  schule:{titel:"Morgen schulfrei – Schule unter Wasser!",
    bild:f=>`<rect width="300" height="200" fill="#bfe3ff"/><rect x="70" y="60" width="160" height="90" fill="#f2c79b"/><path d="M60 62 L150 20 L240 62Z" fill="#c0504d"/>
      <rect x="138" y="110" width="24" height="40" fill="#7a5a44"/>${(f?[90,120,170]:[90,120,170,200]).map(x=>`<rect x="${x}" y="78" width="18" height="18" fill="#8fd0ff" stroke="#fff" stroke-width="2"/>`).join("")}
      <rect x="0" y="150" width="300" height="50" fill="#7ac36a"/>${f?'<path d="M0 132 Q75 124 150 132 T300 132 V200 H0Z" fill="#3d8fd6" opacity=".85"/>':""}
      <rect x="250" y="${f?60:100}" width="6" height="${f?90:50}" fill="#6b7390"/><rect x="256" y="${f?60:100}" width="26" height="16" fill="#ffd54a"/>
      ${f?'<path d="M30 140 l10 -8 l10 8Z" fill="#fff"/><rect x="38" y="122" width="3" height="12" fill="#555"/>':'<circle cx="40" cy="138" r="12" fill="#2f9e5b"/>'}
      <text x="150" y="56" font-size="11" text-anchor="middle" fill="#fff" font-family="sans-serif">SCHULE</text>`,
    stellen:[[150,140,"Wasser eingefügt"],[262,80,"Fahne höher"],[38,132,"Boot statt Busch"],[209,87,"Fenster weg"]]}};
function bildFaelscher({titel,punkte=15,merke,auftrag,szene="rhein",art="Fake"}){return{titel,punkte,merke,auftrag,art,zeige(el,ctx){
  const S=F6_SZENEN[szene],stellen=S.stellen,d=ctx.daten.lp||(ctx.daten.lp={});d.an=d.an||[];d.nein=d.nein||0;const FV=leicht()?6:4;
  const ringe=()=>d.an.map(k=>`<circle cx="${stellen[k][0]}" cy="${stellen[k][1]}" r="24" class="f6-ring"/>`).join("");
  el.innerHTML=laptop(`<div class="kb-feld f6-bf"><div class="f6-post"><b>${S.titel}</b></div><div class="f6-bilder">
      <figure><figcaption>Echtes Foto</figcaption><svg viewBox="0 0 300 200" id="bfo">${S.bild(false)}<g id="bfro">${ringe()}</g></svg></figure>
      <figure class="fake"><figcaption>Geteiltes Foto · tipp auf die Änderungen</figcaption><svg viewBox="0 0 300 200" id="bff">${S.bild(true)}<g id="bfrf">${ringe()}</g></svg></figure></div>
    <div class="f6-bfz"><span>Änderungen gefunden</span><b id="bfz">${d.an.length} / ${stellen.length}</b>${f6Versuche(d.nein,FV)}<em id="bfg"></em></div></div>`,{leiste:"Bild-Fälscher"});
  if(d.an.length>=stellen.length)tfFertig(el,"Fälschung entlarvt!");
  const fx=lpFx(el);
  const klick=(svg,e)=>{if(d.an.length>=stellen.length)return;const r=svg.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*300,py=(e.clientY-r.top)/r.height*200;
    const k=stellen.findIndex(([x,y])=>Math.hypot(px-x,py-y)<24);
    if(k>=0&&!d.an.includes(k)){d.an.push(k);ctx.speichern();const rg=ringe();el.querySelector("#bfro").innerHTML=rg;el.querySelector("#bfrf").innerHTML=rg;
      el.querySelector("#bfz").textContent=`${d.an.length} / ${stellen.length}`;el.querySelector("#bfg").textContent=stellen[k][2];fx.popAn(el.querySelector("#bfz"),"Gefunden!","#0f7a5f");
      if(d.an.length>=stellen.length){setTimeout(()=>tfFertig(el,"Fälschung entlarvt!"),700);ctx.geschafft(punkte)}}
    else if(k<0){ctx.fehler();d.nein++;if(d.nein>FV){d.an=[];d.nein=0;ctx.speichern();f6VonVorn(el,()=>this.zeige(el,ctx));return}ctx.speichern();el.querySelector(".f6-fv").outerHTML=f6Versuche(d.nein,FV);const m=document.createElementNS("http://www.w3.org/2000/svg","g");m.innerHTML=`<path d="M${px-7} ${py-7} l14 14 M${px+7} ${py-7} l-14 14" stroke="#c23b2e" stroke-width="4" stroke-linecap="round"/>`;svg.append(m);setTimeout(()=>m.remove(),700);fx.blitz()}};
  {const v=el.querySelector("#bff");v.addEventListener("click",e=>klick(v,e))}   // nur das geteilte Foto zählt
  ctx.fertig=()=>d.an.length>=stellen.length;ctx.pruefer=()=>{if(d.an.length>=stellen.length){ctx.geschafft(punkte);return true}meldung(el,false,"Finde alle Änderungen.");return false};
  ctx.loesung=()=>{d.an=stellen.map((s,k)=>k);ctx.speichern();this.zeige(el,ctx)};
}}}
