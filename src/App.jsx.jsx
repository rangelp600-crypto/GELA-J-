import { useState, useEffect, useRef } from "react";

// ── CONFIG FIXO ───────────────────────────────────────────────
const WHATSAPP = "5531999999999"; // ← Seu número
const ADMIN_PASS = "25102001";

// ── DESIGN TOKENS ─────────────────────────────────────────────
const T = {
  navy:"#07193E", blue:"#0D47A1", blueM:"#1565C0", blueL:"#E8F0FE",
  red:"#E53935", redL:"#FFEBEE", teal:"#00897B",
  white:"#FFFFFF", bg:"#F4F6FB", card:"#FFFFFF",
  text:"#111827", sub:"#374151", muted:"#6B7280", border:"#E5E9F2",
  success:"#1B8C5A", wa:"#25D366",
  shadow:"0 2px 12px rgba(7,25,62,.10)", shadow2:"0 4px 24px rgba(7,25,62,.14)",
};

// ── FALLBACK IMAGES (Unsplash) ────────────────────────────────
const FALLBACK = {
  hero:   "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=1400&q=85&fit=crop",
  gelo:   "https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?w=500&q=80&fit=crop",
  bebida: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&q=80&fit=crop",
  kit:    "https://images.unsplash.com/photo-1530648672449-81f6c723e2f1?w=500&q=80&fit=crop",
};

const PRODUCTS_DEFAULT = [
  { id:1,  name:"Gelo em Cubo 5kg",       price:12.90, promoPrice:null,  isPromo:false, desc:"Gelo cristalino, ideal para festas e churrascos.",             cat:"Gelo",    img:FALLBACK.gelo,   uploadedImg:null },
  { id:2,  name:"Gelo em Cubo 10kg",      price:22.90, promoPrice:18.90, isPromo:true,  desc:"Embalagem econômica para grandes eventos.",                   cat:"Gelo",    img:FALLBACK.gelo,   uploadedImg:null },
  { id:3,  name:"Gelo em Barra 5kg",      price:14.90, promoPrice:null,  isPromo:false, desc:"Longa duração, perfeito para conservação de bebidas.",        cat:"Gelo",    img:FALLBACK.gelo,   uploadedImg:null },
  { id:4,  name:"Gelo Triturado 5kg",     price:15.90, promoPrice:null,  isPromo:false, desc:"Ideal para coquetéis, drinks e bebidas especiais.",           cat:"Gelo",    img:FALLBACK.gelo,   uploadedImg:null },
  { id:5,  name:"Gelo em Cubo 15kg",      price:29.90, promoPrice:null,  isPromo:false, desc:"Embalagem premium para eventos corporativos.",                cat:"Gelo",    img:FALLBACK.gelo,   uploadedImg:null },
  { id:6,  name:"Água Mineral 500ml ×12", price:18.90, promoPrice:15.90, isPromo:true,  desc:"Caixa com 12 garrafas de água mineral natural gelada.",       cat:"Bebidas", img:FALLBACK.bebida, uploadedImg:null },
  { id:7,  name:"Refrigerante Lata ×12",  price:32.90, promoPrice:null,  isPromo:false, desc:"Caixa com 12 latas sortidas, variedades no pedido.",          cat:"Bebidas", img:FALLBACK.bebida, uploadedImg:null },
  { id:8,  name:"Kit Festa Completo",     price:89.90, promoPrice:74.90, isPromo:true,  desc:"20kg de gelo + 2 caixas de refrigerante. Perfeito!",          cat:"Kits",    img:FALLBACK.kit,    uploadedImg:null },
  { id:9,  name:"Kit Churrasco",          price:59.90, promoPrice:49.90, isPromo:true,  desc:"15kg gelo + 1cx refrigerante + 1cx água. Ideal!",             cat:"Kits",    img:FALLBACK.kit,    uploadedImg:null },
];

const PIX_DEFAULT = {
  key: "gelajá@email.com.br",
  type: "E-mail",
  name: "Gela Já Distribuidora LTDA",
  copyPaste: "",
};

// ── UTILITIES ─────────────────────────────────────────────────
const fmt = (v) => `R$ ${Number(v).toFixed(2).replace(".", ",")}`;
const openWA = (msg) => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");

const compressImage = (file, maxW = 600, quality = 0.78) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width  = Math.round(img.width  * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });

// ── STORAGE HELPERS ───────────────────────────────────────────
const store = {
  async get(key) {
    try { const r = await window.storage.get(key, true); return r ? r.value : null; }
    catch { return null; }
  },
  async set(key, value) {
    try { await window.storage.set(key, value, true); return true; }
    catch (e) { console.warn("Storage set failed:", key, e); return false; }
  },
};

// ── LOGO ──────────────────────────────────────────────────────
function LogoSVG({ size = 36, light = false }) {
  const c = light ? "rgba(255,255,255,.6)" : "#90CAF9";
  const f = light ? "rgba(255,255,255,.15)" : "white";
  return (
    <svg width={size} height={size} viewBox="0 0 80 80">
      <line x1="1" y1="30" x2="24" y2="32" stroke={c} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="0" y1="40" x2="22" y2="40" stroke={c} strokeWidth="3"   strokeLinecap="round"/>
      <line x1="1" y1="50" x2="24" y2="48" stroke={c} strokeWidth="2.5" strokeLinecap="round"/>
      <rect x="20" y="8" width="56" height="64" rx="12" fill={f} stroke={c} strokeWidth="1.5"/>
      <polygon points="48,12 70,24 70,56 48,68 26,56 26,24" fill={light?"rgba(255,255,255,.9)":T.blue}/>
      <polygon points="48,12 70,24 48,30 26,24"             fill={light?"rgba(255,255,255,.5)":"#64B5F6"} opacity=".9"/>
      <polygon points="48,30 70,24 70,56 48,52"             fill={light?"rgba(255,255,255,.7)":T.blueM}/>
      <polygon points="48,30 26,24 26,56 48,52"             fill={light?"rgba(255,255,255,.55)":"#0A2F6E"}/>
      <polygon points="48,16 60,40 48,64 36,40"             fill="white" opacity={light?.22:.12}/>
    </svg>
  );
}

// ── UPLOAD BUTTON ─────────────────────────────────────────────
function UploadBtn({ onFile, label = "Enviar Foto", accept = "image/*", style: sx = {} }) {
  const ref = useRef();
  return (
    <>
      <input ref={ref} type="file" accept={accept} style={{ display:"none" }}
        onChange={async (e) => { if (e.target.files[0]) { const b64 = await compressImage(e.target.files[0]); onFile(b64); e.target.value = ""; }}}/>
      <button type="button" onClick={() => ref.current.click()}
        style={{ display:"inline-flex", alignItems:"center", gap:8, background:T.blueL, color:T.blue, border:`1.5px solid #90CAF9`, borderRadius:9, padding:"9px 16px", fontWeight:700, fontSize:13, cursor:"pointer", ...sx }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        {label}
      </button>
    </>
  );
}

// ── PRODUCT CARD ─────────────────────────────────────────────
function ProdCard({ p, onAdd, compact = false }) {
  const price = p.isPromo ? p.promoPrice : p.price;
  const src   = p.uploadedImg || p.img || FALLBACK.gelo;
  const [err, setErr] = useState(false);
  return (
    <div style={{ background:T.card, borderRadius:16, overflow:"hidden", boxShadow:T.shadow, display:"flex", flexDirection:"column", position:"relative" }}>
      {p.isPromo && <div style={{ position:"absolute", top:10, left:10, zIndex:2, background:T.red, color:"white", borderRadius:6, padding:"3px 10px", fontSize:10, fontWeight:800, letterSpacing:".05em" }}>OFERTA</div>}
      <div style={{ height:compact?130:160, overflow:"hidden", background:"#D9E4F5", flexShrink:0 }}>
        {!err
          ? <img src={src} onError={() => setErr(true)} alt={p.name} style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }}/>
          : <div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", background:"linear-gradient(135deg,#E8F0FE,#C5D8F8)", fontSize:42 }}>{p.cat==="Gelo"?"🧊":p.cat==="Bebidas"?"🥤":"🎉"}</div>
        }
      </div>
      <div style={{ padding:"12px 14px 14px", flex:1, display:"flex", flexDirection:"column", gap:5 }}>
        <div style={{ fontSize:10, fontWeight:800, color:T.blue, letterSpacing:".06em", textTransform:"uppercase" }}>{p.cat}</div>
        <div style={{ fontWeight:700, fontSize:14, color:T.text, lineHeight:1.35 }}>{p.name}</div>
        {!compact && <div style={{ fontSize:12, color:T.muted, lineHeight:1.5, flex:1 }}>{p.desc}</div>}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:6 }}>
          <div>
            {p.isPromo && <div style={{ fontSize:11, color:T.muted, textDecoration:"line-through" }}>{fmt(p.price)}</div>}
            <div style={{ fontSize:17, fontWeight:900, color:p.isPromo?T.red:T.navy }}>{fmt(price)}</div>
          </div>
          <button onClick={() => onAdd(p)} style={{ background:T.blue, color:"white", border:"none", borderRadius:8, padding:"7px 14px", fontWeight:700, fontSize:13, cursor:"pointer" }}>Adicionar</button>
        </div>
      </div>
    </div>
  );
}

// ── PRODUCT FORM (shared by add & edit) ──────────────────────
function ProdForm({ data, onChange, onImageUpload }) {
  const src = data.uploadedImg || data.img;
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
      {/* Image preview + upload */}
      <div style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
        <div style={{ width:100, height:90, borderRadius:10, overflow:"hidden", background:T.bg, border:`1px solid ${T.border}`, flexShrink:0 }}>
          {src
            ? <img src={src} alt="preview" style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
            : <div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, color:T.border }}>📷</div>
          }
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:12, fontWeight:700, color:T.muted, marginBottom:6, textTransform:"uppercase", letterSpacing:".04em" }}>Foto do Produto</div>
          <UploadBtn label="Enviar Foto" onFile={onImageUpload}/>
          {src && <div style={{ fontSize:11, color:T.success, marginTop:5, fontWeight:600 }}>Foto carregada</div>}
        </div>
      </div>

      {/* Fields grid */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        {[
          { k:"name",  l:"Nome do Produto",  pl:"Ex: Gelo em Cubo 5kg", full:true },
          { k:"price", l:"Preço (R$)", pl:"12.90", t:"number" },
          { k:"promoPrice", l:"Preço Promo (R$)", pl:"Deixe vazio se não há promo", t:"number" },
          { k:"cat",   l:"Categoria", type:"select" },
          { k:"desc",  l:"Descrição", pl:"Breve descrição do produto...", full:true },
        ].map(f => (
          <div key={f.k} style={{ gridColumn: f.full ? "1/-1" : "auto" }}>
            <label style={{ display:"block", fontSize:11, fontWeight:800, color:T.muted, marginBottom:4, textTransform:"uppercase", letterSpacing:".04em" }}>{f.l}</label>
            {f.type === "select"
              ? <select value={data[f.k]||"Gelo"} onChange={e => onChange(f.k, e.target.value)}
                  style={{ width:"100%", padding:"10px 12px", border:`1.5px solid ${T.border}`, borderRadius:9, fontSize:13, outline:"none", background:"white", color:T.text }}>
                  {["Gelo","Bebidas","Kits"].map(c => <option key={c}>{c}</option>)}
                </select>
              : <input type={f.t||"text"} placeholder={f.pl} value={data[f.k]||""} onChange={e => onChange(f.k, e.target.value)}
                  style={{ width:"100%", padding:"10px 12px", border:`1.5px solid ${T.border}`, borderRadius:9, fontSize:13, outline:"none", background:"white", color:T.text, boxSizing:"border-box" }}/>
            }
          </div>
        ))}
      </div>

      <label style={{ display:"flex", alignItems:"center", gap:8, fontSize:13, fontWeight:700, color:T.sub, cursor:"pointer" }}>
        <input type="checkbox" checked={!!data.isPromo} onChange={e => onChange("isPromo", e.target.checked)}/>
        Marcar como promoção
      </label>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// MAIN APP
// ═════════════════════════════════════════════════════════════
export default function GelaJa() {
  const font = "'Nunito', 'Segoe UI', system-ui, sans-serif";

  // ── Core state ──────────────────────────────────────────────
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [savedMsg,  setSavedMsg]  = useState("");
  const [view,      setView]      = useState("home");
  const [products,  setProducts]  = useState(PRODUCTS_DEFAULT);
  const [banner,    setBanner]    = useState("Gelo 10kg por R$ 18,90 · Kit Festa por R$ 74,90 — só hoje!");
  const [pix,       setPix]       = useState(PIX_DEFAULT);
  const [qrCode,    setQrCode]    = useState(null); // base64 string
  const [cart,      setCart]      = useState([]);
  const [orders,    setOrders]    = useState([]);

  // ── Checkout state ──────────────────────────────────────────
  const [ckStep,    setCkStep]    = useState("form");
  const [placed,    setPlaced]    = useState(null);
  const [form,      setForm]      = useState({ name:"", phone:"", address:"", note:"" });

  // ── Admin state ─────────────────────────────────────────────
  const [catFilter, setCatFilter] = useState("Todos");
  const [adminTab,  setAdminTab]  = useState("dash");
  const [isAdmin,   setIsAdmin]   = useState(false);
  const [adminPw,   setAdminPw]   = useState("");
  const [adminErr,  setAdminErr]  = useState("");
  const [editProd,  setEditProd]  = useState(null);
  const [addMode,   setAddMode]   = useState(false);
  const [newP,      setNewP]      = useState({ name:"", price:"", promoPrice:"", isPromo:false, desc:"", cat:"Gelo", uploadedImg:null, img:FALLBACK.gelo });
  const [editPix,   setEditPix]   = useState(PIX_DEFAULT);

  // ── Load from shared storage on mount ───────────────────────
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap";
    document.head.appendChild(link);

    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      // Products metadata
      const prodRaw = await store.get("gj-products");
      let prods = prodRaw ? JSON.parse(prodRaw) : PRODUCTS_DEFAULT;

      // Product images (stored separately to avoid size limits)
      prods = await Promise.all(prods.map(async (p) => {
        const img = await store.get(`gj-img-${p.id}`);
        return { ...p, uploadedImg: img || p.uploadedImg || null };
      }));
      setProducts(prods);

      // Pix config
      const pixRaw = await store.get("gj-pix");
      if (pixRaw) { const p = JSON.parse(pixRaw); setPix(p); setEditPix(p); }

      // QR code image
      const qr = await store.get("gj-qr");
      if (qr) setQrCode(qr);

      // Banner
      const bn = await store.get("gj-banner");
      if (bn) setBanner(bn);
    } catch (e) {
      console.warn("Load error:", e);
    }
    setLoading(false);
  };

  const showSaved = (msg = "Salvo com sucesso!") => {
    setSavedMsg(msg); setTimeout(() => setSavedMsg(""), 2500);
  };

  // ── Save products to shared storage ─────────────────────────
  const persistProducts = async (prods) => {
    setSaving(true);
    // Save metadata without images (images go separately)
    const meta = prods.map(({ uploadedImg, ...rest }) => rest);
    await store.set("gj-products", JSON.stringify(meta));
    // Save each product's uploaded image
    for (const p of prods) {
      if (p.uploadedImg) await store.set(`gj-img-${p.id}`, p.uploadedImg);
    }
    setSaving(false);
    showSaved();
  };

  const persistPix = async (pixData) => {
    setSaving(true);
    await store.set("gj-pix", JSON.stringify(pixData));
    setSaving(false);
    showSaved();
  };

  const persistQr = async (b64) => {
    setSaving(true);
    await store.set("gj-qr", b64);
    setSaving(false);
    showSaved("QR Code salvo!");
  };

  const persistBanner = async (txt) => {
    await store.set("gj-banner", txt);
    showSaved("Banner salvo!");
  };

  // ── Cart helpers ─────────────────────────────────────────────
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + (i.p.isPromo ? i.p.promoPrice : i.p.price) * i.qty, 0);
  const promos    = products.filter(p => p.isPromo);
  const newOrds   = orders.filter(o => o.status === "Novo").length;
  const filtered  = catFilter === "Todos" ? products : products.filter(p => p.cat === catFilter);

  const addToCart = (p) => setCart(c => { const ex = c.find(i => i.p.id === p.id); return ex ? c.map(i => i.p.id === p.id ? { ...i, qty: i.qty + 1 } : i) : [...c, { p, qty: 1 }]; });
  const chgQty    = (id, d) => setCart(c => c.map(i => i.p.id !== id ? i : i.qty + d < 1 ? null : { ...i, qty: i.qty + d }).filter(Boolean));
  const rmItem    = (id) => setCart(c => c.filter(i => i.p.id !== id));

  // ── Checkout helpers ─────────────────────────────────────────
  const placeOrder = () => {
    if (!form.name || !form.phone || !form.address) return null;
    const o = { id: Date.now(), items: [...cart], total: cartTotal, ...form, status: "Novo", time: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }), date: new Date().toLocaleDateString("pt-BR") };
    setOrders(p => [o, ...p]); setCart([]); setForm({ name: "", phone: "", address: "", note: "" });
    return o;
  };
  const sendReceipt = (o) => {
    const lines = o.items.map(i => `• ${i.qty}x ${i.p.name} — ${fmt((i.p.isPromo ? i.p.promoPrice : i.p.price) * i.qty)}`).join("\n");
    openWA(`🧊 *Pedido Gela Já*\n\n👤 ${o.name}\n📍 ${o.address}\n📞 ${o.phone}\n\n*Itens:*\n${lines}\n\n💰 *Total: ${fmt(o.total)}*\n\n${o.note ? `Obs: ${o.note}\n\n` : ""}Pagamento Pix confirmado ✅`);
  };

  // ── Admin helpers ────────────────────────────────────────────
  const loginAdmin = () => {
    if (adminPw === ADMIN_PASS) { setIsAdmin(true); setAdminErr(""); nav("admin"); }
    else setAdminErr("Senha incorreta.");
  };

  const updateProduct = (prods) => { setProducts(prods); persistProducts(prods); };

  const saveEdit = () => {
    if (!editProd) return;
    const updated = products.map(p => p.id === editProd.id ? editProd : p);
    setEditProd(null);
    updateProduct(updated);
  };

  const saveNew = () => {
    if (!newP.name || !newP.price) return;
    const prod = { ...newP, id: Date.now(), price: parseFloat(newP.price) || 0, promoPrice: newP.isPromo ? (parseFloat(newP.promoPrice) || 0) : null };
    const updated = [...products, prod];
    setNewP({ name: "", price: "", promoPrice: "", isPromo: false, desc: "", cat: "Gelo", uploadedImg: null, img: FALLBACK.gelo });
    setAddMode(false);
    updateProduct(updated);
  };

  const delProd = (id) => {
    if (!window.confirm("Remover produto?")) return;
    const updated = products.filter(p => p.id !== id);
    updateProduct(updated);
  };

  const savePix = async () => {
    setPix({ ...editPix });
    await persistPix(editPix);
  };

  const nav = (v) => setView(v);

  // ── Shared styles ────────────────────────────────────────────
  const inp  = (ex = {}) => ({ width:"100%", padding:"11px 14px", border:`1.5px solid ${T.border}`, borderRadius:10, fontSize:14, boxSizing:"border-box", outline:"none", background:"white", color:T.text, fontFamily:font, ...ex });
  const pill = (a) => ({ background:a?T.navy:"white", color:a?"white":T.sub, border:`1.5px solid ${a?T.navy:T.border}`, borderRadius:50, padding:"7px 18px", cursor:"pointer", fontWeight:a?700:600, fontSize:13, whiteSpace:"nowrap", fontFamily:font });
  const pTitle = { fontSize:24, fontWeight:900, color:T.navy, margin:"0 0 6px", fontFamily:font };
  const pSub   = { color:T.muted, fontSize:14, margin:"0 0 22px", lineHeight:1.6 };
  const navLnk = (a) => ({ background:a?"rgba(255,255,255,.2)":"transparent", color:"white", border:"none", padding:"8px 15px", borderRadius:8, cursor:"pointer", fontWeight:a?800:600, fontSize:13.5, whiteSpace:"nowrap", fontFamily:font });
  const sBtn   = (bg, col, ex = {}) => ({ background:bg, color:col, border:"none", borderRadius:10, padding:"11px 20px", fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:font, ...ex });
  const oBtn   = (ex = {}) => ({ background:"white", color:T.navy, border:`2px solid ${T.navy}`, borderRadius:10, padding:"10px 20px", fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:font, ...ex });
  const atBtn  = (a) => ({ background:a?T.navy:"transparent", color:a?"white":T.muted, border:"none", padding:"10px 22px", borderRadius:"8px 8px 0 0", cursor:"pointer", fontWeight:a?800:600, fontSize:13.5, fontFamily:font });

  // ── Loading screen ───────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight:"100vh", background:T.bg, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:16 }}>
      <LogoSVG size={56}/>
      <div style={{ fontWeight:700, color:T.muted, fontSize:14 }}>Carregando Gela Já...</div>
    </div>
  );

  // ── Saving toast ─────────────────────────────────────────────
  const Toast = () => savedMsg ? (
    <div style={{ position:"fixed", bottom:24, right:24, background:T.success, color:"white", borderRadius:10, padding:"12px 20px", fontWeight:700, fontSize:14, boxShadow:T.shadow2, zIndex:999 }}>
      ✓ {savedMsg}
    </div>
  ) : null;

  return (
    <div style={{ fontFamily:font, background:T.bg, minHeight:"100vh", color:T.text }}>
      <Toast/>

      {/* ══ HEADER ════════════════════════════════════════════ */}
      <header style={{ background:T.navy, padding:"0 24px", display:"flex", alignItems:"center", justifyContent:"space-between", height:60, position:"sticky", top:0, zIndex:200, boxShadow:"0 2px 16px rgba(7,25,62,.35)", gap:8 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer", flexShrink:0 }} onClick={() => nav("home")}>
          <LogoSVG size={40} light/>
          <div style={{ lineHeight:1 }}>
            <div style={{ fontWeight:900, fontSize:19, color:"white", letterSpacing:"-.3px" }}>Gela Já</div>
            <div style={{ fontSize:9, color:"rgba(255,255,255,.55)", fontWeight:700, letterSpacing:".05em", textTransform:"uppercase" }}>Sua Bebida, Sem Espera.</div>
          </div>
        </div>
        <nav style={{ display:"flex", gap:2, flexWrap:"wrap", justifyContent:"center" }}>
          {[["home","Início"],["products","Produtos"],["promotions","Promoções"],["atendimento","Atendimento"],["pix","Pix"],["contato","Contato"]].map(([id, lbl]) => (
            <button key={id} style={navLnk(view===id)} onClick={() => nav(id)}>{lbl}</button>
          ))}
        </nav>
        <div style={{ display:"flex", gap:8, alignItems:"center", flexShrink:0 }}>
          <button onClick={() => nav("cart")} style={{ background:"rgba(255,255,255,.12)", border:"1px solid rgba(255,255,255,.2)", borderRadius:8, padding:"7px 14px", color:"white", cursor:"pointer", fontWeight:700, fontSize:13, display:"flex", alignItems:"center", gap:7, fontFamily:font }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            {cartCount > 0 && <span style={{ background:T.red, borderRadius:12, minWidth:20, height:20, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:800, padding:"0 5px" }}>{cartCount}</span>}
          </button>
          {isAdmin
            ? <button style={navLnk(view==="admin")} onClick={() => nav("admin")}>Admin{newOrds > 0 && <span style={{ background:T.red, borderRadius:10, padding:"1px 6px", fontSize:11, fontWeight:800, marginLeft:5 }}>{newOrds}</span>}</button>
            : <button style={{ ...navLnk(false), opacity:.5, fontSize:12 }} onClick={() => nav("admin-login")}>Admin</button>
          }
        </div>
      </header>

      {/* ══ TICKER ════════════════════════════════════════════ */}
      {!["admin","admin-login"].includes(view) && (
        <div style={{ background:T.blue, color:"white", textAlign:"center", padding:"7px 16px", fontSize:12.5, fontWeight:700, letterSpacing:".03em" }}>{banner}</div>
      )}

      <main style={{ maxWidth:1120, margin:"0 auto", padding:"0 20px 60px" }}>

        {/* ══ HOME ══════════════════════════════════════════ */}
        {view==="home" && (
          <div>
            {/* Hero flyer */}
            <div style={{ borderRadius:20, overflow:"hidden", marginTop:24, marginBottom:32, position:"relative", height:340, boxShadow:T.shadow2 }}>
              <img src={FALLBACK.hero} alt="Bebidas geladas" style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }}/>
              <div style={{ position:"absolute", inset:0, background:"linear-gradient(90deg,rgba(7,25,62,.82) 0%,rgba(7,25,62,.45) 55%,rgba(7,25,62,.08) 100%)" }}/>
              <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", padding:"0 44px" }}>
                <div>
                  <div style={{ background:T.red, color:"white", borderRadius:6, padding:"4px 12px", fontSize:11, fontWeight:800, letterSpacing:".06em", textTransform:"uppercase", marginBottom:14, width:"fit-content" }}>Entrega Expressa</div>
                  <h1 style={{ color:"white", fontWeight:900, fontSize:34, lineHeight:1.2, margin:"0 0 10px", maxWidth:380 }}>Bebidas e gelo<br/>na sua porta</h1>
                  <p style={{ color:"rgba(255,255,255,.8)", fontSize:15, margin:"0 0 24px", lineHeight:1.5, maxWidth:320 }}>Entrega rápida, gelo cristalino e bebidas geladas. Peça agora!</p>
                  <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
                    <button style={sBtn("white", T.navy, { fontSize:15, padding:"12px 28px", borderRadius:10, fontWeight:800 })} onClick={() => nav("products")}>Ver Produtos</button>
                    <button style={{ background:T.wa, color:"white", border:"none", borderRadius:10, padding:"12px 22px", fontWeight:700, fontSize:15, cursor:"pointer", fontFamily:font }} onClick={() => openWA("Olá! Vim pelo site Gela Já e quero fazer um pedido.")}>WhatsApp</button>
                  </div>
                </div>
              </div>
            </div>

            {promos.length > 0 && (
              <section style={{ marginBottom:36 }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
                  <div><h2 style={{ margin:0, fontSize:20, fontWeight:900, color:T.navy }}>Ofertas</h2><p style={{ margin:0, fontSize:13, color:T.muted }}>Promoções por tempo limitado</p></div>
                  <button style={{ background:"none", border:"none", color:T.blue, fontWeight:800, cursor:"pointer", fontSize:13.5, fontFamily:font }} onClick={() => nav("promotions")}>Ver todas →</button>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:16 }}>
                  {promos.map(p => <ProdCard key={p.id} p={p} onAdd={addToCart} compact/>)}
                </div>
              </section>
            )}

            <section>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
                <div><h2 style={{ margin:0, fontSize:20, fontWeight:900, color:T.navy }}>Produtos</h2><p style={{ margin:0, fontSize:13, color:T.muted }}>Gelo, bebidas e kits completos</p></div>
                <button style={{ background:"none", border:"none", color:T.blue, fontWeight:800, cursor:"pointer", fontSize:13.5, fontFamily:font }} onClick={() => nav("products")}>Ver catálogo →</button>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:16 }}>
                {products.slice(0, 4).map(p => <ProdCard key={p.id} p={p} onAdd={addToCart}/>)}
              </div>
            </section>
          </div>
        )}

        {/* ══ PRODUCTS ══════════════════════════════════════ */}
        {view==="products" && (
          <div style={{ paddingTop:28 }}>
            <h1 style={pTitle}>Catálogo de Produtos</h1>
            <p style={pSub}>Escolha seus produtos e adicione ao carrinho.</p>
            <div style={{ display:"flex", gap:8, marginBottom:24, overflowX:"auto", paddingBottom:4 }}>
              {["Todos","Gelo","Bebidas","Kits"].map(c => <button key={c} style={pill(catFilter===c)} onClick={() => setCatFilter(c)}>{c}</button>)}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:16 }}>
              {filtered.map(p => <ProdCard key={p.id} p={p} onAdd={addToCart}/>)}
            </div>
          </div>
        )}

        {/* ══ PROMOTIONS ════════════════════════════════════ */}
        {view==="promotions" && (
          <div style={{ paddingTop:28 }}>
            <h1 style={pTitle}>Ofertas</h1>
            <p style={pSub}>Promoções especiais por tempo limitado.</p>
            {promos.length === 0
              ? <div style={{ background:"white", borderRadius:16, padding:60, textAlign:"center", color:T.muted, boxShadow:T.shadow }}><p style={{ fontSize:16 }}>Nenhuma promoção ativa no momento.</p></div>
              : <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:16 }}>{promos.map(p => <ProdCard key={p.id} p={p} onAdd={addToCart}/>)}</div>
            }
          </div>
        )}

        {/* ══ ATENDIMENTO ══════════════════════════════════ */}
        {view==="atendimento" && (
          <div style={{ paddingTop:28, maxWidth:560 }}>
            <h1 style={pTitle}>Atendimento</h1>
            <p style={pSub}>Nossa equipe está pronta para atender você.</p>
            <div style={{ background:T.navy, borderRadius:16, padding:28, marginBottom:16, boxShadow:T.shadow2 }}>
              <div style={{ color:"white", fontWeight:800, fontSize:17, marginBottom:6 }}>Fale no WhatsApp</div>
              <div style={{ color:"rgba(255,255,255,.65)", fontSize:13, marginBottom:18 }}>Respondemos em minutos</div>
              <button style={{ background:T.wa, color:"white", border:"none", padding:"14px", borderRadius:12, fontWeight:800, cursor:"pointer", fontSize:16, width:"100%", fontFamily:font }} onClick={() => openWA("Olá! Vim pelo site Gela Já e preciso de atendimento.")}>Iniciar Conversa no WhatsApp</button>
            </div>
            <div style={{ background:"white", borderRadius:16, padding:24, boxShadow:T.shadow }}>
              <h3 style={{ margin:"0 0 16px", color:T.navy, fontWeight:800, fontSize:16 }}>Horário de Funcionamento</h3>
              {[["Segunda a Sábado","08:00 – 22:00"],["Domingo e Feriados","09:00 – 20:00"]].map(([d, h]) => (
                <div key={d} style={{ display:"flex", justifyContent:"space-between", padding:"12px 0", borderBottom:`1px solid ${T.border}`, fontSize:14 }}>
                  <span style={{ color:T.sub, fontWeight:600 }}>{d}</span><span style={{ fontWeight:800, color:T.navy }}>{h}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══ PIX ══════════════════════════════════════════ */}
        {view==="pix" && (
          <div style={{ paddingTop:28, maxWidth:460 }}>
            <h1 style={pTitle}>Pagamento via Pix</h1>
            <p style={pSub}>Pagamento instantâneo, sem taxas.</p>
            <div style={{ background:"white", borderRadius:16, padding:28, boxShadow:T.shadow }}>
              {/* QR Code */}
              <div style={{ background:T.bg, borderRadius:12, padding:24, marginBottom:20, textAlign:"center", border:`2px dashed ${T.border}` }}>
                {qrCode
                  ? <img src={qrCode} alt="QR Code Pix" style={{ maxWidth:200, maxHeight:200, display:"block", margin:"0 auto", borderRadius:8 }}/>
                  : <div style={{ padding:16 }}><div style={{ fontSize:52, marginBottom:8 }}>📱</div><div style={{ fontWeight:700, color:T.sub, fontSize:14 }}>QR Code Pix</div><div style={{ fontSize:12, color:T.muted, marginTop:4 }}>Configurado pelo administrador</div></div>
                }
              </div>

              {[["Tipo da Chave", pix.type],["Chave Pix", pix.key],["Favorecido", pix.name]].map(([l, v]) => (
                <div key={l} style={{ padding:"12px 14px", background:T.bg, borderRadius:10, marginBottom:10 }}>
                  <div style={{ fontSize:10, fontWeight:800, color:T.muted, letterSpacing:".06em", textTransform:"uppercase", marginBottom:3 }}>{l}</div>
                  <div style={{ fontWeight:700, color:T.navy, fontSize:15 }}>{v || "—"}</div>
                </div>
              ))}

              {pix.copyPaste && (
                <div style={{ padding:"12px 14px", background:T.bg, borderRadius:10, marginBottom:16 }}>
                  <div style={{ fontSize:10, fontWeight:800, color:T.muted, letterSpacing:".06em", textTransform:"uppercase", marginBottom:6 }}>Pix Copia e Cola</div>
                  <div style={{ fontFamily:"monospace", fontSize:11, color:T.sub, wordBreak:"break-all", lineHeight:1.5 }}>{pix.copyPaste.slice(0,60)}…</div>
                </div>
              )}

              <button style={sBtn(T.navy, "white", { width:"100%", padding:"13px", borderRadius:11, fontSize:14 })} onClick={() => { navigator.clipboard?.writeText(pix.copyPaste || pix.key); alert("Copiado!"); }}>
                Copiar {pix.copyPaste ? "Código Pix" : "Chave Pix"}
              </button>
            </div>
          </div>
        )}

        {/* ══ CONTATO ══════════════════════════════════════ */}
        {view==="contato" && (
          <div style={{ paddingTop:28, maxWidth:500 }}>
            <h1 style={pTitle}>Contato</h1>
            <p style={pSub}>Entre em contato por qualquer canal.</p>
            <div style={{ background:"white", borderRadius:16, padding:24, boxShadow:T.shadow }}>
              {[["WhatsApp", WHATSAPP.replace("55","").replace(/(\d{2})(\d{5})(\d{4})$/,"($1) $2-$3")],["E-mail","contato@gelaja.com.br"],["Área de Entrega","Consulte disponibilidade pelo WhatsApp"],["Horário","Seg–Sáb 8h-22h · Dom 9h-20h"]].map(([l, v]) => (
                <div key={l} style={{ padding:"13px 0", borderBottom:`1px solid ${T.border}` }}>
                  <div style={{ fontSize:10, fontWeight:800, color:T.muted, letterSpacing:".05em", textTransform:"uppercase", marginBottom:3 }}>{l}</div>
                  <div style={{ fontWeight:700, color:T.navy, fontSize:14 }}>{v}</div>
                </div>
              ))}
              <button style={{ background:T.wa, color:"white", border:"none", padding:"13px", borderRadius:11, fontWeight:800, cursor:"pointer", fontSize:15, width:"100%", marginTop:18, fontFamily:font }} onClick={() => openWA("Olá! Vim pelo site Gela Já.")}>Falar pelo WhatsApp</button>
            </div>
          </div>
        )}

        {/* ══ CART ══════════════════════════════════════════ */}
        {view==="cart" && (
          <div style={{ paddingTop:28, maxWidth:600 }}>
            <h1 style={pTitle}>Carrinho</h1>
            {cart.length === 0
              ? <div style={{ background:"white", borderRadius:16, padding:64, textAlign:"center", boxShadow:T.shadow }}>
                  <p style={{ color:T.muted, marginBottom:20, fontSize:15 }}>Seu carrinho está vazio.</p>
                  <button style={sBtn(T.navy, "white", { padding:"12px 28px", borderRadius:10 })} onClick={() => nav("products")}>Ver Produtos</button>
                </div>
              : <>
                  <div style={{ background:"white", borderRadius:16, overflow:"hidden", boxShadow:T.shadow, marginBottom:14 }}>
                    {cart.map((item, idx) => {
                      const price = item.p.isPromo ? item.p.promoPrice : item.p.price;
                      const src   = item.p.uploadedImg || item.p.img;
                      return (
                        <div key={item.p.id} style={{ display:"flex", alignItems:"center", padding:"14px 18px", borderBottom:idx < cart.length-1 ? `1px solid ${T.border}` : "none", gap:14 }}>
                          <div style={{ width:52, height:52, borderRadius:10, overflow:"hidden", background:T.bg, flexShrink:0 }}>
                            <img src={src} alt={item.p.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} onError={e => e.target.style.display="none"}/>
                          </div>
                          <div style={{ flex:1 }}><div style={{ fontWeight:700, fontSize:14 }}>{item.p.name}</div><div style={{ fontSize:12, color:T.muted }}>{fmt(price)} por unidade</div></div>
                          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                            <button style={{ background:T.bg, border:"none", width:30, height:30, borderRadius:8, cursor:"pointer", fontWeight:800, fontSize:16, fontFamily:font }} onClick={() => chgQty(item.p.id, -1)}>−</button>
                            <span style={{ fontWeight:800, minWidth:22, textAlign:"center", fontSize:15 }}>{item.qty}</span>
                            <button style={{ background:T.navy, color:"white", border:"none", width:30, height:30, borderRadius:8, cursor:"pointer", fontWeight:800, fontSize:16, fontFamily:font }} onClick={() => chgQty(item.p.id, 1)}>+</button>
                          </div>
                          <div style={{ fontWeight:800, color:T.navy, minWidth:72, textAlign:"right", fontSize:14 }}>{fmt(price * item.qty)}</div>
                          <button style={{ background:"none", border:"none", cursor:"pointer", color:T.muted, padding:4, display:"flex" }} onClick={() => rmItem(item.p.id)}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ background:"white", borderRadius:16, padding:"16px 20px", marginBottom:14, boxShadow:T.shadow, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontWeight:700, fontSize:16 }}>Total</span>
                    <span style={{ fontWeight:900, fontSize:26, color:T.navy }}>{fmt(cartTotal)}</span>
                  </div>
                  <div style={{ display:"flex", gap:10 }}>
                    <button style={oBtn({ flex:1, padding:"13px", borderRadius:11 })} onClick={() => nav("products")}>← Continuar</button>
                    <button style={sBtn(T.navy, "white", { flex:2, padding:"13px", borderRadius:11, fontSize:15 })} onClick={() => { setCkStep("form"); nav("checkout"); }}>Finalizar Pedido →</button>
                  </div>
                </>
            }
          </div>
        )}

        {/* ══ CHECKOUT — FORM ═══════════════════════════════ */}
        {view==="checkout" && ckStep==="form" && (
          <div style={{ paddingTop:28, maxWidth:540 }}>
            <h1 style={pTitle}>Finalizar Pedido</h1>
            <p style={pSub}>Preencha seus dados de entrega.</p>
            <div style={{ background:"white", borderRadius:16, padding:24, marginBottom:14, boxShadow:T.shadow }}>
              {[{k:"name",l:"Nome completo",pl:"Seu nome"},{k:"phone",l:"Telefone",pl:"(31) 9 9999-9999",t:"tel"},{k:"address",l:"Endereço de entrega",pl:"Rua, número, bairro"},{k:"note",l:"Observações (opcional)",pl:"Complemento, referência..."}].map(f => (
                <div key={f.k} style={{ marginBottom:14 }}>
                  <label style={{ display:"block", fontSize:11, fontWeight:800, color:T.muted, marginBottom:5, textTransform:"uppercase", letterSpacing:".04em" }}>{f.l}</label>
                  <input type={f.t||"text"} placeholder={f.pl} value={form[f.k]} onChange={e => setForm(p => ({ ...p, [f.k]:e.target.value }))} style={inp()}/>
                </div>
              ))}
            </div>
            <div style={{ background:T.bg, borderRadius:14, padding:"14px 18px", marginBottom:14, border:`1px solid ${T.border}` }}>
              <div style={{ fontWeight:800, fontSize:14, color:T.navy, marginBottom:10 }}>Resumo</div>
              {cart.map(i => { const pr = i.p.isPromo ? i.p.promoPrice : i.p.price; return <div key={i.p.id} style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:6, color:T.sub }}><span>{i.qty}× {i.p.name}</span><span style={{ fontWeight:700 }}>{fmt(pr * i.qty)}</span></div>; })}
              <div style={{ borderTop:`1px solid ${T.border}`, marginTop:10, paddingTop:10, fontWeight:900, display:"flex", justifyContent:"space-between", fontSize:16 }}>
                <span>Total</span><span style={{ color:T.navy }}>{fmt(cartTotal)}</span>
              </div>
            </div>
            <button disabled={!form.name||!form.phone||!form.address} style={sBtn(!form.name||!form.phone||!form.address?"#CBD5E1":T.navy,"white",{width:"100%",padding:"14px",borderRadius:11,fontSize:15,opacity:!form.name||!form.phone||!form.address?.6:1})} onClick={() => { const o = placeOrder(); if (o) { setPlaced(o); setCkStep("pix"); }}}>
              Ir para Pagamento Pix →
            </button>
          </div>
        )}

        {/* CHECKOUT — PIX */}
        {view==="checkout" && ckStep==="pix" && placed && (
          <div style={{ paddingTop:28, maxWidth:460 }}>
            <h1 style={pTitle}>Pagamento Pix</h1>
            <p style={pSub}>Realize o pagamento e confirme abaixo.</p>
            <div style={{ background:"white", borderRadius:16, padding:28, boxShadow:T.shadow, textAlign:"center" }}>
              <div style={{ background:T.bg, borderRadius:12, padding:24, marginBottom:18, border:`2px dashed ${T.border}` }}>
                {qrCode
                  ? <img src={qrCode} alt="QR Code Pix" style={{ maxWidth:180, maxHeight:180, display:"block", margin:"0 auto", borderRadius:8 }}/>
                  : <div style={{ padding:8 }}><div style={{ fontSize:52, marginBottom:8 }}>📱</div><div style={{ fontWeight:700, color:T.sub, fontSize:14 }}>QR Code Pix</div></div>
                }
              </div>
              <div style={{ padding:"12px 14px", background:T.bg, borderRadius:10, marginBottom:12, textAlign:"left" }}>
                <div style={{ fontSize:10, fontWeight:800, color:T.muted, letterSpacing:".06em", textTransform:"uppercase", marginBottom:3 }}>Chave Pix</div>
                <div style={{ fontWeight:800, color:T.navy, fontSize:15 }}>{pix.key}</div>
                {pix.name && <div style={{ fontSize:12, color:T.muted, marginTop:2 }}>{pix.name}</div>}
              </div>
              <div style={{ background:"#FFF3E0", borderRadius:10, padding:16, marginBottom:20 }}>
                <div style={{ fontSize:11, fontWeight:800, color:"#E65100", letterSpacing:".04em", textTransform:"uppercase", marginBottom:4 }}>Valor a Pagar</div>
                <div style={{ fontSize:30, fontWeight:900, color:"#BF360C" }}>{fmt(placed.total)}</div>
              </div>
              {pix.copyPaste && (
                <button style={{ ...sBtn(T.blueL, T.blue, { width:"100%", padding:"11px", borderRadius:10, marginBottom:10, fontSize:13 }) }} onClick={() => { navigator.clipboard?.writeText(pix.copyPaste); alert("Código Pix copiado!"); }}>
                  Copiar Código Pix (Copia e Cola)
                </button>
              )}
              <button style={sBtn(T.success, "white", { width:"100%", padding:"14px", borderRadius:11, fontSize:15, marginBottom:10 })} onClick={() => setCkStep("success")}>
                Confirmar Pagamento Realizado
              </button>
              <button style={{ background:"none", border:`1px solid ${T.border}`, color:T.muted, padding:"11px", borderRadius:10, fontWeight:600, cursor:"pointer", fontSize:13, width:"100%", fontFamily:font }} onClick={() => { navigator.clipboard?.writeText(pix.key); alert("Chave copiada!"); }}>
                Copiar Chave Pix
              </button>
            </div>
          </div>
        )}

        {/* CHECKOUT — SUCCESS */}
        {view==="checkout" && ckStep==="success" && placed && (
          <div style={{ paddingTop:28, maxWidth:480, textAlign:"center" }}>
            <div style={{ background:"white", borderRadius:16, padding:40, boxShadow:T.shadow }}>
              <div style={{ width:72, height:72, background:"#E8F5E9", borderRadius:50, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px" }}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={T.success} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <h2 style={{ color:T.success, margin:"0 0 8px", fontWeight:900, fontSize:22 }}>Pedido Confirmado!</h2>
              <p style={{ color:T.muted, marginBottom:24, lineHeight:1.6, fontSize:14 }}>Obrigado, <strong style={{ color:T.navy }}>{placed.name}</strong>! Seu pedido foi recebido.</p>
              <div style={{ background:T.bg, borderRadius:12, padding:"14px 16px", marginBottom:24, textAlign:"left" }}>
                <div style={{ fontWeight:800, fontSize:13, color:T.navy, marginBottom:10 }}>Pedido #{String(placed.id).slice(-4)}</div>
                {placed.items.map(i => { const pr = i.p.isPromo ? i.p.promoPrice : i.p.price; return <div key={i.p.id} style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:5, color:T.sub }}><span>{i.qty}× {i.p.name}</span><span>{fmt(pr * i.qty)}</span></div>; })}
                <div style={{ borderTop:`1px solid ${T.border}`, marginTop:8, paddingTop:8, fontWeight:900, display:"flex", justifyContent:"space-between", fontSize:15 }}>
                  <span>Total</span><span style={{ color:T.navy }}>{fmt(placed.total)}</span>
                </div>
              </div>
              <button style={{ background:T.wa, color:"white", border:"none", padding:"14px", borderRadius:11, fontWeight:800, cursor:"pointer", fontSize:15, width:"100%", marginBottom:10, fontFamily:font }} onClick={() => sendReceipt(placed)}>
                Enviar Comprovante pelo WhatsApp
              </button>
              <button style={oBtn({ width:"100%", padding:"12px", borderRadius:11 })} onClick={() => { setCkStep("form"); setPlaced(null); nav("home"); }}>
                Fazer Novo Pedido
              </button>
            </div>
          </div>
        )}

        {/* ══ ADMIN LOGIN ════════════════════════════════════ */}
        {view==="admin-login" && (
          <div style={{ maxWidth:380, margin:"60px auto" }}>
            <div style={{ background:"white", borderRadius:20, padding:36, boxShadow:T.shadow2, textAlign:"center" }}>
              <div style={{ marginBottom:16 }}><LogoSVG size={56}/></div>
              <h2 style={{ color:T.navy, margin:"0 0 6px", fontWeight:900, fontSize:20 }}>Acesso Administrativo</h2>
              <p style={{ color:T.muted, marginBottom:24, fontSize:13 }}>Digite a senha para acessar o painel.</p>
              <input type="password" placeholder="Senha" value={adminPw} onChange={e => setAdminPw(e.target.value)} onKeyDown={e => e.key==="Enter" && loginAdmin()} style={inp({ marginBottom:8, fontSize:15, padding:"13px", border:`1.5px solid ${adminErr?T.red:T.border}` })}/>
              {adminErr && <p style={{ color:T.red, fontSize:13, margin:"0 0 12px", fontWeight:700 }}>{adminErr}</p>}
              <button style={sBtn(T.navy, "white", { width:"100%", padding:"13px", borderRadius:11, fontSize:15, marginTop:4 })} onClick={loginAdmin}>Entrar</button>
            </div>
          </div>
        )}

        {/* ══ ADMIN PANEL ════════════════════════════════════ */}
        {view==="admin" && isAdmin && (
          <div style={{ paddingTop:24 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20, flexWrap:"wrap", gap:10 }}>
              <div>
                <h1 style={{ ...pTitle, margin:0 }}>Painel Administrativo</h1>
                <p style={{ margin:"4px 0 0", fontSize:13, color:T.muted }}>Alterações são salvas e sincronizadas para todos os usuários automaticamente.</p>
              </div>
              <div style={{ display:"flex", gap:8 }}>
                {saving && <span style={{ color:T.muted, fontSize:13, alignSelf:"center" }}>Salvando…</span>}
                <button style={sBtn(T.red, "white", { padding:"9px 18px", borderRadius:9, fontSize:13 })} onClick={() => { setIsAdmin(false); nav("home"); }}>Sair</button>
              </div>
            </div>

            {/* Admin tabs */}
            <div style={{ display:"flex", gap:2, borderBottom:`2px solid ${T.border}`, marginBottom:24, flexWrap:"wrap" }}>
              {[["dash","Dashboard"],["products","Produtos"],["pix-admin","Pix & QR Code"],["orders",`Pedidos${newOrds>0?` (${newOrds})`:""}`]].map(([id, lbl]) => (
                <button key={id} style={atBtn(adminTab===id)} onClick={() => setAdminTab(id)}>{lbl}</button>
              ))}
            </div>

            {/* ─ DASHBOARD ─ */}
            {adminTab==="dash" && (
              <div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:14, marginBottom:24 }}>
                  {[[products.length,"Produtos",T.navy],[promos.length,"Promoções",T.red],[orders.length,"Pedidos",T.success],[newOrds,"Novos",T.red]].map(([v, l, c]) => (
                    <div key={l} style={{ background:"white", borderRadius:14, padding:"20px 16px", boxShadow:T.shadow, textAlign:"center" }}>
                      <div style={{ fontSize:30, fontWeight:900, color:c }}>{v}</div>
                      <div style={{ fontSize:12, color:T.muted, marginTop:4, fontWeight:700, textTransform:"uppercase", letterSpacing:".04em" }}>{l}</div>
                    </div>
                  ))}
                </div>
                <div style={{ background:"white", borderRadius:14, padding:22, boxShadow:T.shadow }}>
                  <h3 style={{ margin:"0 0 12px", color:T.navy, fontWeight:800, fontSize:14, textTransform:"uppercase", letterSpacing:".04em" }}>Banner Promocional</h3>
                  <div style={{ display:"flex", gap:10 }}>
                    <input value={banner} onChange={e => setBanner(e.target.value)} style={inp({ flex:1 })}/>
                    <button style={sBtn(T.navy, "white", { borderRadius:9, whiteSpace:"nowrap" })} onClick={() => persistBanner(banner)}>Salvar</button>
                  </div>
                </div>
              </div>
            )}

            {/* ─ PRODUCTS ─ */}
            {adminTab==="products" && (
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
                  <h2 style={{ margin:0, fontSize:18, fontWeight:900, color:T.navy }}>Gerenciar Produtos</h2>
                  <button style={sBtn(T.navy, "white", { borderRadius:9, fontSize:13 })} onClick={() => { setAddMode(true); setEditProd(null); }}>+ Novo Produto</button>
                </div>

                {/* ADD FORM */}
                {addMode && (
                  <div style={{ background:T.blueL, borderRadius:14, border:`1px solid #90CAF9`, padding:22, marginBottom:22 }}>
                    <h3 style={{ margin:"0 0 16px", color:T.navy, fontWeight:800, fontSize:15 }}>Adicionar Produto</h3>
                    <ProdForm
                      data={newP}
                      onChange={(k, v) => setNewP(p => ({ ...p, [k]: v }))}
                      onImageUpload={(b64) => setNewP(p => ({ ...p, uploadedImg: b64 }))}
                    />
                    <div style={{ display:"flex", gap:10, marginTop:16, justifyContent:"flex-end" }}>
                      <button style={oBtn({ padding:"9px 16px", fontSize:13, borderRadius:9 })} onClick={() => setAddMode(false)}>Cancelar</button>
                      <button style={sBtn(T.success, "white", { borderRadius:9, fontSize:13, padding:"9px 20px" })} onClick={saveNew}>Salvar Produto</button>
                    </div>
                  </div>
                )}

                {/* PRODUCT LIST */}
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  {products.map(p => (
                    <div key={p.id} style={{ background:"white", borderRadius:14, boxShadow:T.shadow, overflow:"hidden" }}>
                      {editProd?.id === p.id ? (
                        <div style={{ padding:20 }}>
                          <div style={{ fontWeight:800, fontSize:14, color:T.navy, marginBottom:16 }}>Editando: {p.name}</div>
                          <ProdForm
                            data={editProd}
                            onChange={(k, v) => setEditProd(ep => ({ ...ep, [k]: v }))}
                            onImageUpload={(b64) => setEditProd(ep => ({ ...ep, uploadedImg: b64 }))}
                          />
                          <div style={{ display:"flex", gap:10, marginTop:16, justifyContent:"flex-end" }}>
                            <button style={oBtn({ padding:"9px 16px", fontSize:13, borderRadius:9 })} onClick={() => setEditProd(null)}>Cancelar</button>
                            <button style={sBtn(T.success, "white", { borderRadius:9, fontSize:13, padding:"9px 20px" })} onClick={saveEdit}>Salvar Alterações</button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ display:"flex", alignItems:"center", padding:"12px 18px", gap:14 }}>
                          <div style={{ width:54, height:54, borderRadius:10, overflow:"hidden", background:T.bg, flexShrink:0 }}>
                            <img src={p.uploadedImg||p.img} alt={p.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} onError={e => e.target.style.display="none"}/>
                          </div>
                          <div style={{ flex:1 }}>
                            <div style={{ fontWeight:700, fontSize:14, color:T.text }}>{p.name}</div>
                            <div style={{ fontSize:12, color:T.muted }}>{p.isPromo ? `${fmt(p.promoPrice)} (promo, de ${fmt(p.price)})` : fmt(p.price)}</div>
                          </div>
                          {p.isPromo && <span style={{ background:T.redL, color:T.red, borderRadius:20, padding:"2px 10px", fontSize:10, fontWeight:800 }}>PROMO</span>}
                          <button style={sBtn(T.blueL, T.navy, { borderRadius:8, fontSize:12, padding:"7px 14px" })} onClick={() => { setEditProd({ ...p }); setAddMode(false); }}>Editar</button>
                          <button style={sBtn("#FEE2E2", T.red, { borderRadius:8, fontSize:12, padding:"7px 12px" })} onClick={() => delProd(p.id)}>Remover</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ─ PIX & QR CODE ─ */}
            {adminTab==="pix-admin" && (
              <div style={{ maxWidth:600 }}>
                <h2 style={{ margin:"0 0 6px", fontSize:18, fontWeight:900, color:T.navy }}>Pix & QR Code</h2>
                <p style={{ color:T.muted, fontSize:13, marginBottom:24, lineHeight:1.6 }}>Configure as informações de pagamento. As alterações são sincronizadas para todos os clientes imediatamente.</p>

                {/* QR CODE UPLOAD */}
                <div style={{ background:"white", borderRadius:14, padding:24, boxShadow:T.shadow, marginBottom:16 }}>
                  <h3 style={{ margin:"0 0 16px", color:T.navy, fontWeight:800, fontSize:15 }}>QR Code Pix</h3>
                  <div style={{ display:"flex", gap:16, alignItems:"flex-start" }}>
                    <div style={{ width:140, height:140, borderRadius:12, overflow:"hidden", background:T.bg, border:`2px dashed ${T.border}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      {qrCode
                        ? <img src={qrCode} alt="QR Code" style={{ width:"100%", height:"100%", objectFit:"contain" }}/>
                        : <div style={{ textAlign:"center", color:T.muted }}><div style={{ fontSize:36, marginBottom:4 }}>📱</div><div style={{ fontSize:11 }}>Sem QR Code</div></div>
                      }
                    </div>
                    <div style={{ flex:1 }}>
                      <p style={{ color:T.sub, fontSize:13, lineHeight:1.6, marginBottom:14 }}>Faça upload da imagem do QR Code gerado pelo seu banco. A imagem será exibida na página de pagamento e no checkout.</p>
                      <UploadBtn
                        label="Enviar QR Code"
                        onFile={async (b64) => { setQrCode(b64); await persistQr(b64); }}
                        style={{ marginBottom:8 }}
                      />
                      {qrCode && (
                        <button style={{ display:"block", marginTop:8, background:"none", border:"none", color:T.red, fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:font }} onClick={async () => { setQrCode(null); await store.set("gj-qr", ""); showSaved("QR Code removido."); }}>
                          Remover QR Code
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* PIX INFO FORM */}
                <div style={{ background:"white", borderRadius:14, padding:24, boxShadow:T.shadow }}>
                  <h3 style={{ margin:"0 0 18px", color:T.navy, fontWeight:800, fontSize:15 }}>Informações do Pix</h3>

                  <div style={{ marginBottom:14 }}>
                    <label style={{ display:"block", fontSize:11, fontWeight:800, color:T.muted, marginBottom:5, textTransform:"uppercase", letterSpacing:".04em" }}>Tipo da Chave</label>
                    <select value={editPix.type} onChange={e => setEditPix(p => ({ ...p, type: e.target.value }))}
                      style={{ width:"100%", padding:"11px 14px", border:`1.5px solid ${T.border}`, borderRadius:10, fontSize:14, outline:"none", background:"white", color:T.text, fontFamily:font }}>
                      {["CPF","CNPJ","E-mail","Telefone","Chave Aleatória"].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>

                  {[
                    { k:"key",       l:"Chave Pix",       pl:"Ex: email@empresa.com.br" },
                    { k:"name",      l:"Nome do Favorecido", pl:"Ex: João da Silva ME" },
                  ].map(f => (
                    <div key={f.k} style={{ marginBottom:14 }}>
                      <label style={{ display:"block", fontSize:11, fontWeight:800, color:T.muted, marginBottom:5, textTransform:"uppercase", letterSpacing:".04em" }}>{f.l}</label>
                      <input placeholder={f.pl} value={editPix[f.k]||""} onChange={e => setEditPix(p => ({ ...p, [f.k]: e.target.value }))} style={inp()}/>
                    </div>
                  ))}

                  <div style={{ marginBottom:18 }}>
                    <label style={{ display:"block", fontSize:11, fontWeight:800, color:T.muted, marginBottom:5, textTransform:"uppercase", letterSpacing:".04em" }}>
                      Pix Copia e Cola <span style={{ fontSize:10, fontWeight:600, color:T.muted, textTransform:"none" }}>(código longo gerado pelo banco — opcional)</span>
                    </label>
                    <textarea
                      placeholder="Cole aqui o código Pix gerado pelo seu banco (ex: 00020126580014br.gov.bcb.pix...)"
                      value={editPix.copyPaste||""}
                      onChange={e => setEditPix(p => ({ ...p, copyPaste: e.target.value }))}
                      rows={4}
                      style={{ ...inp(), resize:"vertical", fontFamily:"monospace", fontSize:12, lineHeight:1.5 }}
                    />
                    <div style={{ fontSize:11, color:T.muted, marginTop:4 }}>Cole o código gerado pelo app do seu banco em "Receber via Pix → Copiar código".</div>
                  </div>

                  <button style={sBtn(T.navy, "white", { borderRadius:10, padding:"12px 24px", fontSize:14, width:"100%" })} onClick={savePix}>
                    Salvar Informações do Pix
                  </button>
                </div>
              </div>
            )}

            {/* ─ ORDERS ─ */}
            {adminTab==="orders" && (
              <div>
                <h2 style={{ margin:"0 0 6px", fontSize:18, fontWeight:900, color:T.navy }}>Pedidos</h2>
                <p style={{ color:newOrds>0?T.red:T.muted, fontWeight:newOrds>0?700:400, fontSize:14, marginBottom:20 }}>
                  {newOrds > 0 ? `${newOrds} pedido${newOrds>1?"s":""} novo${newOrds>1?"s":""} aguardando atendimento.` : "Todos os pedidos estão atualizados."}
                </p>
                {orders.length === 0
                  ? <div style={{ background:"white", borderRadius:14, padding:56, textAlign:"center", color:T.muted, boxShadow:T.shadow }}><p style={{ fontSize:15 }}>Nenhum pedido ainda. Aparecem aqui em tempo real.</p></div>
                  : <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                      {orders.map(o => (
                        <div key={o.id} style={{ background:"white", borderRadius:14, border:`2px solid ${o.status==="Novo"?T.red:T.border}`, padding:"18px 22px", boxShadow:T.shadow }}>
                          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                            <div><div style={{ fontWeight:900, fontSize:15, color:T.navy }}>Pedido #{String(o.id).slice(-4)}</div><div style={{ fontSize:12, color:T.muted, marginTop:2 }}>{o.date} às {o.time}</div></div>
                            <span style={{ background:o.status==="Novo"?"#FFF3E0":"#E8F5E9", color:o.status==="Novo"?"#BF360C":T.success, borderRadius:20, padding:"5px 14px", fontSize:12, fontWeight:800 }}>{o.status}</span>
                          </div>
                          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, fontSize:13, marginBottom:12, color:T.sub }}>
                            {[["Cliente",o.name],["Telefone",o.phone]].map(([l, v]) => <div key={l}><span style={{ color:T.muted, fontWeight:700 }}>{l}: </span>{v}</div>)}
                            <div style={{ gridColumn:"1/-1" }}><span style={{ color:T.muted, fontWeight:700 }}>Endereço: </span>{o.address}</div>
                            {o.note && <div style={{ gridColumn:"1/-1" }}><span style={{ color:T.muted, fontWeight:700 }}>Obs: </span>{o.note}</div>}
                          </div>
                          <div style={{ background:T.bg, borderRadius:10, padding:"12px 14px", marginBottom:14 }}>
                            {o.items.map(i => { const pr = i.p.isPromo ? i.p.promoPrice : i.p.price; return <div key={i.p.id} style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:4, color:T.sub }}><span>{i.qty}× {i.p.name}</span><span>{fmt(pr * i.qty)}</span></div>; })}
                            <div style={{ borderTop:`1px solid ${T.border}`, marginTop:8, paddingTop:8, fontWeight:900, display:"flex", justifyContent:"space-between", fontSize:15 }}>
                              <span style={{ color:T.navy }}>Total</span><span style={{ color:T.navy }}>{fmt(o.total)}</span>
                            </div>
                          </div>
                          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                            {o.status==="Novo" && <button style={sBtn(T.success,"white",{borderRadius:9,fontSize:13,flex:1,padding:"10px"})} onClick={() => setOrders(prev => prev.map(x => x.id===o.id ? { ...x, status:"Concluído" } : x))}>Marcar Concluído</button>}
                            <button style={sBtn(T.blueL,T.navy,{borderRadius:9,fontSize:13,padding:"10px 14px"})} onClick={() => openWA(`Olá ${o.name}! Seu pedido da Gela Já está sendo preparado. Total: ${fmt(o.total)}.`)}>Contatar Cliente</button>
                          </div>
                        </div>
                      ))}
                    </div>
                }
              </div>
            )}
          </div>
        )}
      </main>

      {/* ══ FOOTER ═══════════════════════════════════════════ */}
      {!["admin","admin-login"].includes(view) && (
        <footer style={{ background:T.navy, padding:"32px 24px" }}>
          <div style={{ maxWidth:1120, margin:"0 auto", display:"flex", flexWrap:"wrap", gap:24, justifyContent:"space-between", alignItems:"center" }}>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <LogoSVG size={40} light/>
              <div><div style={{ fontWeight:900, fontSize:17, color:"white" }}>Gela Já</div><div style={{ fontSize:11, color:"rgba(255,255,255,.5)", marginTop:1 }}>Sua Bebida, Sem Espera.</div></div>
            </div>
            <div style={{ fontSize:12, color:"rgba(255,255,255,.35)", textAlign:"center" }}>© {new Date().getFullYear()} Gela Já. Todos os direitos reservados.</div>
            <button style={{ background:T.wa, color:"white", border:"none", padding:"11px 22px", borderRadius:10, fontWeight:800, cursor:"pointer", fontSize:14, fontFamily:font }} onClick={() => openWA("Olá! Vim pelo site Gela Já.")}>
              WhatsApp
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
