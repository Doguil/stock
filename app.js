const q = new URLSearchParams(location.search), main = $("main");
const wa = t => CFG.whatsapp ? `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(t)}` : "?p=contactos";
const hello = "Olá! Gostaria de obter informações sobre as vossas viaturas.";
const ext = (url, label, cls="") => url ? `<a class="btn ${cls}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>` : "";
$("header").innerHTML = `<a class="logo" href="index.html">${brand()}</a><nav><a href="index.html">Início</a><a href="?p=viaturas">Viaturas</a><a href="?p=sobre">Sobre Nós</a><a href="?p=contactos">Contactos</a><a class="btn" href="admin.html">Entrar</a></nav>`;
$("footer").innerHTML = `<div class="logo">${brand()}</div><p>Há sempre um carro para si.</p><p>${ext(CFG.instagram,"Instagram","line")} ${ext(CFG.whatsapp&&wa(hello),"WhatsApp","line")}</p><p>${esc(CFG.email)} ${esc(CFG.local)}</p>`;
$(".float").href = wa(hello);

const card = c => `<article class="card"><a href="?v=${c.id}">
<div class="ph">${c.fotos[0] ? `<img loading="lazy" src="${esc(c.fotos[0])}" alt="${esc(c.marca+" "+c.modelo)}">` : "Sem fotografia"}<span class="tag">${esc(c.estado)}</span></div>
<h3>${esc(c.marca)} ${esc(c.modelo)}</h3><p>${esc(c.versao)}</p>
<p class="specs">${c.ano} | ${num(c.km)} km | ${esc(c.combustivel)}<br>${num(c.cilindrada)} cm³ | ${c.potencia} cv | ${esc(c.caixa)}</p>
<strong>${eur(c.preco)}</strong><span class="btn">Ver detalhes</span></a></article>`;
const grid = l => l.length ? `<div class="grid">${l.map(card).join("")}</div>` : `<p>De momento não há viaturas para mostrar. <a href="${wa(hello)}">Fale connosco</a> sobre o que procura.</p>`;
const list = async () => { const {data,error} = await db.from("viaturas").select("*").eq("publicado",true).order("created_at",{ascending:false}); if(error) throw error; return data; };
const title = t => document.title = t + " | STOCKIUM CARS";

const pages = {
async home() {
  main.innerHTML = `<section class="hero"><div><h1>Encontre o carro certo para si.</h1><p>Há sempre um carro para si.</p><a class="btn" href="?p=viaturas">Ver viaturas disponíveis</a></div></section>
  <section><h2>Viaturas em destaque</h2><div id="dest">A carregar…</div></section>
  <section class="dark"><h2>STOCKIUM CARS</h2><p>Compramos e vendemos automóveis com uma relação próxima e clara. Ajudamo-lo a escolher de acordo com o que precisa e o que quer investir.</p></section>
  <section><h2>Porquê escolher-nos</h2><div class="cols"><div><h3>Transparência</h3><p>Informação clara sobre cada viatura.</p></div><div><h3>Acompanhamento</h3><p>Fala diretamente connosco, do primeiro contacto à decisão.</p></div><div><h3>À sua medida</h3><p>Soluções para diferentes orçamentos e necessidades.</p></div></div></section>
  <section class="cta"><h2>Procura um carro em particular?</h2>${ext(wa(hello),"Falar no WhatsApp","light")}</section>`;
  if (CFG.hero) $(".hero").style.backgroundImage = `linear-gradient(90deg,#000d,#0003),url("${CFG.hero}")`;
  $("#dest").innerHTML = grid((await list()).filter(c=>c.estado!=="Vendido").slice(0,3));
},
async viaturas() {
  title("Viaturas");
  const all = await list(), opts = k => [...new Set(all.map(c=>c[k]))].sort().map(v=>`<option>${esc(v)}</option>`).join("");
  main.innerHTML = `<section><h1>Viaturas</h1><form class="filters">
  <label>Marca<select name="marca"><option value="">Todas</option>${opts("marca")}</select></label>
  <label>Combustível<select name="combustivel"><option value="">Todos</option>${opts("combustivel")}</select></label>
  <label>Preço mínimo<input type="number" name="min" min="0"></label><label>Preço máximo<input type="number" name="max" min="0"></label>
  <label>Ano desde<input type="number" name="ano"></label><label>Km até<input type="number" name="km" min="0"></label>
  <button type="reset" class="btn line">Limpar</button></form><div id="res"></div></section>`;
  const f = $(".filters"), run = () => { const v = Object.fromEntries(new FormData(f));
    $("#res").innerHTML = grid(all.filter(c => (!v.marca||c.marca===v.marca) && (!v.combustivel||c.combustivel===v.combustivel) && (!v.min||c.preco>=+v.min) && (!v.max||c.preco<=+v.max) && (!v.ano||c.ano>=+v.ano) && (!v.km||c.km<=+v.km))); };
  f.oninput = run; f.onsubmit = e => e.preventDefault(); f.onreset = () => setTimeout(run); run();
},
async carro() {
  const {data:c} = await db.from("viaturas").select("*").eq("id",q.get("v")).eq("publicado",true).maybeSingle();
  if (!c) return main.innerHTML = `<section><h1>Viatura não encontrada</h1><a class="btn" href="?p=viaturas">Ver viaturas</a></section>`;
  const nome = `${c.marca} ${c.modelo}`; title(`${nome} ${c.ano}`);
  $('meta[name="description"]').content = `${nome} ${c.versao||""}, ${c.ano}, ${num(c.km)} km, ${eur(c.preco)}`;
  const msg = `Olá! Tenho interesse na viatura ${nome} anunciada no vosso website. Gostaria de obter mais informações.\n${location.href}`;
  $(".float").href = wa(msg);
  const specs = [["Marca",c.marca],["Modelo",c.modelo],["Versão",c.versao],["Ano",c.ano],["Quilómetros",num(c.km)+" km"],["Combustível",c.combustivel],["Cilindrada",num(c.cilindrada)+" cm³"],["Potência",c.potencia+" cv"],["Caixa",c.caixa],["Portas",c.portas],["Cor",c.cor]];
  main.innerHTML = `<section class="detail"><div>${c.fotos.length ? `<button class="main"><img alt="${esc(nome)}"></button><div class="thumbs">${c.fotos.map((u,i)=>`<button data-i="${i}"><img loading="lazy" src="${esc(u)}" alt="Foto ${i+1}"></button>`).join("")}</div>` : "Sem fotografias"}</div>
  <div><h1>${esc(nome)}</h1><p>${esc(c.versao)}</p><p class="price">${eur(c.preco)}</p><p><span class="tag">${esc(c.estado)}</span></p>
  <p>${ext(wa(msg),"Contactar pelo WhatsApp")} ${ext(CFG.instagram,"Ver Instagram","line")} <button class="btn line" id="share">Partilhar</button></p>
  <dl>${specs.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v||"-")}</dd>`).join("")}</dl></div></section>
  <section><h2>Descrição</h2><p class="pre">${esc(c.descricao)}</p><h2>Equipamentos e extras</h2><ul>${(c.extras||"").split("\n").filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></section>`;
  $("#share").onclick = async e => { if (navigator.share) return navigator.share({title:nome,url:location.href}).catch(()=>{}); await navigator.clipboard.writeText(location.href); e.target.textContent="Ligação copiada"; };
  if (!c.fotos.length) return;
  let i = 0; const d = $("dialog"), n = c.fotos.length;
  const show = x => { i = (x+n)%n; $(".main img").src = c.fotos[i]; if (d.open) d.querySelector("img").src = c.fotos[i]; };
  show(0);
  document.querySelectorAll("[data-i]").forEach(b => b.onclick = () => show(+b.dataset.i));
  $(".main").onclick = () => { d.innerHTML = `<img src="${esc(c.fotos[i])}" alt="${esc(nome)}"><div><button class="btn" data-s="-1">Anterior</button> <button class="btn" data-s="1">Seguinte</button> <button class="btn line" data-s="0">Fechar</button></div>`; d.showModal(); };
  d.onclick = e => { const s = e.target.dataset.s; if (s==="0") d.close(); else if (s) show(i+ +s); };
  d.onkeydown = e => { if (e.key==="ArrowLeft") show(i-1); if (e.key==="ArrowRight") show(i+1); };
},
sobre() {
  title("Sobre Nós");
  main.innerHTML = `<section><h1>Sobre nós</h1><h2>Há sempre um carro para si.</h2><p>A STOCKIUM CARS dedica-se à compra e venda de automóveis. Acreditamos que escolher um carro deve ser simples e sem surpresas.</p><p>O nosso compromisso é trabalhar com profissionalismo e transparência, dar informação clara e acompanhar cada cliente de forma personalizada, com soluções para diferentes orçamentos e necessidades.</p><a class="btn" href="?p=viaturas">Ver viaturas disponíveis</a></section>`;
},
contactos() {
  title("Contactos");
  main.innerHTML = `<section><h1>Contactos</h1><p>${ext(CFG.whatsapp&&wa(hello),"WhatsApp")} ${ext(CFG.instagram,"Instagram","line")}</p>
  <p>Email: ${CFG.email?`<a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a>`:"a disponibilizar em breve"}<br>Localização: ${esc(CFG.local||"a disponibilizar em breve")}</p>
  <form class="contact"><label>Nome<input name="n" required maxlength="80"></label><label>Mensagem<textarea name="m" required maxlength="800" rows="4"></textarea></label><button class="btn">Enviar pelo WhatsApp</button></form></section>`;
  $(".contact").onsubmit = e => { e.preventDefault(); const f = new FormData(e.target);
    if (!CFG.whatsapp) return alert("O número de WhatsApp ainda não está configurado.");
    window.open(wa(`Olá! Sou ${f.get("n")}. ${f.get("m")}`),"_blank","noopener"); };
}};
Promise.resolve().then(() => pages[q.has("v") ? "carro" : pages[q.get("p")] ? q.get("p") : "home"]()).catch(() => main.insertAdjacentHTML("beforeend",`<p class="err">Não foi possível carregar as viaturas. Tente novamente.</p>`));
