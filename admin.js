const main = $("main");
let cars = [], recovering = location.hash.includes("type=recovery");
const ok = r => { if (r.error) { alert("Erro: " + r.error.message); throw r.error; } return r.data; };
const head = on => { $("header").innerHTML = `<a class="logo" href="index.html">${brand()}</a>${on?'<nav><button class="btn line" id="out">Terminar sessão</button></nav>':""}`; if(on) $("#out").onclick = async () => { await db.auth.signOut(); login(); }; };

function login() {
  head(false);
  main.innerHTML = `<section><h1>Entrar no painel</h1><form class="contact"><label>Email<input type="email" name="email" required></label><label>Palavra-passe<input type="password" name="password" required></label><button class="btn">Entrar</button><button type="button" class="btn line" id="rec">Recuperar palavra-passe</button></form></section>`;
  const f = $("form");
  f.onsubmit = async e => { e.preventDefault(); ok(await db.auth.signInWithPassword(Object.fromEntries(new FormData(f)))); dash(); };
  $("#rec").onclick = async () => { if (!f.email.value) return alert("Escreva o seu email primeiro."); ok(await db.auth.resetPasswordForEmail(f.email.value,{redirectTo:location.origin+location.pathname})); alert("Se o email existir, receberá uma ligação."); };
}
function newPassword() {
  head(false);
  main.innerHTML = `<section><h1>Nova palavra-passe</h1><form class="contact"><input type="password" name="p" minlength="10" required aria-label="Nova palavra-passe"><button class="btn">Guardar</button></form></section>`;
  $("form").onsubmit = async e => { e.preventDefault(); ok(await db.auth.updateUser({password:e.target.p.value})); recovering=false; dash(); };
}
async function dash() {
  head(true);
  cars = ok(await db.from("viaturas").select("*").order("created_at",{ascending:false}));
  const n = f => cars.filter(f).length;
  main.innerHTML = `<section><h1>Painel</h1><div class="cols stats">${[["Total",cars.length],["Disponíveis",n(c=>c.publicado&&c.estado==="Disponível")],["Vendidas",n(c=>c.estado==="Vendido")],["Rascunhos",n(c=>!c.publicado)]].map(([k,v])=>`<div><h2>${v}</h2>${k}</div>`).join("")}</div>
  <p><button class="btn" id="new">Adicionar viatura</button></p><h2>Anúncios, do mais recente</h2>
  ${cars.map(c=>`<div class="row" data-id="${c.id}"><span><b>${esc(c.marca)} ${esc(c.modelo)}</b><br>${eur(c.preco)} | ${esc(c.estado)} | ${c.publicado?"Publicado":"Rascunho"}</span><span><button data-a="edit">Editar</button><button data-a="pub">${c.publicado?"Retirar":"Publicar"}</button><button data-a="sold">Marcar vendido</button><button data-a="del">Eliminar</button></span></div>`).join("") || "<p>Ainda não há viaturas.</p>"}</section>`;
  $("#new").onclick = () => edit({fotos:[]});
  main.querySelectorAll("[data-a]").forEach(b => b.onclick = async () => {
    const c = cars.find(x => x.id === b.closest(".row").dataset.id), a = b.dataset.a, t = () => db.from("viaturas");
    if (a==="edit") return edit(c);
    if (a==="del") { if (!confirm("Eliminar este anúncio?")) return; ok(await t().delete().eq("id",c.id)); await removeFiles(c.fotos); }
    else ok(await t().update(a==="pub" ? {publicado:!c.publicado} : {estado:"Vendido"}).eq("id",c.id));
    dash();
  });
}
const removeFiles = urls => { const p = urls.map(u => u.split("/fotos/")[1]).filter(Boolean); return p.length && db.storage.from("fotos").remove(p); };
function edit(c) {
  let fotos = [...c.fotos], added = [];
  const inp = (k,l,type="text",req=true) => `<label>${l}<input name="${k}" type="${type}" ${req?"required":""} ${type==="number"?'min="0" step="1"':'maxlength="120"'} value="${esc(c[k])}"></label>`;
  const sel = (k,l,o) => `<label>${l}<select name="${k}">${o.map(v=>`<option ${c[k]===v?"selected":""}>${v}</option>`).join("")}</select></label>`;
  main.innerHTML = `<section><h1>${c.id?"Editar":"Nova"} viatura</h1><form class="filters">
  ${inp("marca","Marca")}${inp("modelo","Modelo")}${inp("versao","Versão","text",false)}${inp("ano","Ano","number")}${inp("km","Quilómetros","number")}
  ${sel("combustivel","Combustível",["Gasolina","Diesel","Híbrido","Híbrido Plug-in","Elétrico","GPL"])}
  ${inp("cilindrada","Cilindrada (cm³; 0 se elétrico)","number")}${inp("potencia","Potência (cv)","number")}${sel("caixa","Caixa",["Manual","Automática"])}
  ${inp("portas","Portas","number")}${inp("cor","Cor")}${inp("preco","Preço (€)","number")}${sel("estado","Estado",["Disponível","Reservado","Vendido"])}
  <label class="wide">Descrição<textarea name="descricao" rows="6">${esc(c.descricao)}</textarea></label>
  <label class="wide">Equipamentos e extras (um por linha)<textarea name="extras" rows="6">${esc(c.extras)}</textarea></label>
  <label class="wide">Adicionar fotografias (a primeira é a principal)<input type="file" id="up" accept="image/jpeg,image/png,image/webp" multiple></label><div class="wide thumbs" id="pics"></div>
  <div class="wide"><button class="btn" value="1">Publicar</button> <button class="btn line" value="">Guardar como rascunho</button> <button type="button" class="btn line" id="back">Cancelar</button></div></form></section>`;
  const paint = () => { $("#pics").innerHTML = fotos.map((u,i)=>`<figure><img src="${esc(u)}" alt="Foto ${i+1}">${[["main","Principal"],["left","◀"],["right","▶"],["rm","Remover"]].map(([a,l])=>`<button type="button" data-i="${i}" data-a="${a}">${l}</button>`).join("")}</figure>`).join(""); };
  paint();
  $("#pics").onclick = e => { const {a,i} = e.target.dataset; if (!a) return; const x = +i, [u] = fotos.splice(x,1);
    if (a!=="rm") fotos.splice(a==="main"?0:Math.max(0,x+(a==="left"?-1:1)),0,u); paint(); };
  $("#up").onchange = async e => {
    const btns = main.querySelectorAll("button"); btns.forEach(b=>b.disabled=true);
    try { for (const file of e.target.files) {
      // reduz a imagem antes de enviar, para o site carregar depressa
      const img = await createImageBitmap(file), k = Math.min(1,1920/img.width), cv = document.createElement("canvas");
      cv.width = img.width*k; cv.height = img.height*k; cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
      const blob = await new Promise(r => cv.toBlob(r,"image/jpeg",0.82)), path = crypto.randomUUID()+".jpg";
      ok(await db.storage.from("fotos").upload(path,blob,{contentType:"image/jpeg"}));
      const url = db.storage.from("fotos").getPublicUrl(path).data.publicUrl; fotos.push(url); added.push(url); paint();
    } } finally { main.querySelectorAll("button").forEach(b=>b.disabled=false); e.target.value=""; }
  };
  $("#back").onclick = async () => { await removeFiles(added); dash(); };
  $("form").onsubmit = async e => { e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    for (const k of ["ano","km","cilindrada","potencia","portas","preco"]) d[k] = +d[k];
    d.fotos = fotos; d.publicado = !!e.submitter.value;
    ok(await (c.id ? db.from("viaturas").update(d).eq("id",c.id) : db.from("viaturas").insert(d)));
    await removeFiles([...c.fotos,...added].filter(u=>!fotos.includes(u))); dash();
  };
}
db.auth.onAuthStateChange(ev => { if (ev==="PASSWORD_RECOVERY") { recovering=true; setTimeout(newPassword); } });
db.auth.getSession().then(({data}) => recovering && data.session ? newPassword() : data.session ? dash() : login());
