// Edite apenas este ficheiro para configurar o site
const CFG = {
  supabaseUrl: "https://O-SEU-PROJETO.supabase.co",
  supabaseKey: "A-SUA-CHAVE-ANON-PUBLICA",   // nunca a service_role
  whatsapp: "351961265444",   // ex.: "351912345678"
  instagram: "https://www.instagram.com/rodrigojoiia/",  // ex.: "https://instagram.com/oseuperfil"
  email: "",
  local: "",
  logo: "",       // ex.: "logo.png"
  hero: ""        // ex.: "hero.jpg" (foto própria ou licenciada)
};
const db = CFG.supabaseUrl.includes("O-SEU-PROJETO") ? demoDb() : supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const eur = n => Number(n).toLocaleString("pt-PT", {style:"currency", currency:"EUR", maximumFractionDigits:0});
const num = n => Number(n).toLocaleString("pt-PT");
const brand = () => CFG.logo ? `<img src="${esc(CFG.logo)}" alt="STOCKIUM CARS">` : "STOCKIUM <b>CARS</b>";

// MODO DE DEMONSTRAÇÃO: só atua enquanto o Supabase não estiver configurado.
// Os dados ficam apenas neste navegador.
function demoDb() {
  const EMAIL = "demo@stockium.example", PASS = "Demo-Stockium-2026";
  const read = () => JSON.parse(localStorage.getItem("demo_cars") || "[]");
  const save = l => { try { localStorage.setItem("demo_cars", JSON.stringify(l)); return {error:null}; }
    catch { return {error:{message:"Espaço da demonstração cheio. Use menos fotografias."}}; } };
  const files = {};
  const query = () => {
    let op = "select", data, one; const tests = [];
    const match = r => tests.every(([k,v]) => r[k] === v);
    const run = () => {
      let l = read();
      if (op === "insert") return save([{...data, id:crypto.randomUUID(), created_at:new Date().toISOString()}, ...l]);
      if (op === "update") return save(l.map(r => match(r) ? {...r,...data} : r));
      if (op === "delete") return save(l.filter(r => !match(r)));
      l = l.filter(match); return {data: one ? l[0] || null : l, error:null};
    };
    const q = { select:() => q, order:() => q, eq:(k,v) => (tests.push([k,v]), q),
      maybeSingle:() => (one = true, q), insert:d => (op="insert", data=d, q), update:d => (op="update", data=d, q),
      delete:() => (op="delete", q), then:(ok,ko) => Promise.resolve().then(run).then(ok,ko) };
    return q;
  };
  const no = {error:{message:"Não disponível na demonstração."}};
  return {
    from: query,
    auth: {
      signInWithPassword: async c => c.email === EMAIL && c.password === PASS ? (sessionStorage.setItem("demo_in","1"), {error:null}) : {error:{message:"Email ou palavra-passe incorretos."}},
      signOut: async () => sessionStorage.removeItem("demo_in"),
      getSession: async () => ({data:{session: sessionStorage.getItem("demo_in")}}),
      onAuthStateChange: () => {}, resetPasswordForEmail: async () => no, updateUser: async () => no
    },
    storage: { from: () => ({
      upload: (path, blob) => new Promise(res => { const f = new FileReader(); f.onload = () => { files[path] = f.result; res({error:null}); }; f.readAsDataURL(blob); }),
      getPublicUrl: path => ({data:{publicUrl:files[path]}}), remove: async () => ({error:null})
    })}
  };
}
