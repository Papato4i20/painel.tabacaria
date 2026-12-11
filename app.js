/* =====================================================================
   PAPATO GESTÃO • app.js
   Painel de gestão da Papato Tabacaria (Supabase + Cloudflare Pages)
   ===================================================================== */
(() => {
"use strict";

/* ------------------------------------------------------------------ CONFIG
   A chave abaixo é a PUBLISHABLE (pública) — a mesma que já está no site.
   Ela pode ficar no código: quem protege os dados é o login + RLS do banco. */
const SB_URL = "https://evshkedpoqgqptgckjwa.supabase.co";
const SB_KEY = "sb_publishable_8Ojan7r7MmRJxuUuqKvfHw_CpB9NMjE";
const SITE_URL = "https://papatotabacaria.pages.dev";
/* Login por USUÁRIO: o Supabase exige e-mail internamente, então o painel
   transforma "papato" em "papato@paineltabacaria.pages.dev" sem mostrar isso. */
const LOGIN_DOMAIN = "paineltabacaria.pages.dev";
const PANEL_URL = "https://paineltabacaria.pages.dev";
const cleanUser = (u) => String(u || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9._-]/g, "");
const userToEmail = (u) => (String(u).includes("@") ? String(u).trim().toLowerCase() : `${cleanUser(u)}@${LOGIN_DOMAIN}`);
const emailToUser = (e) => { const s = String(e || "").toLowerCase(); return s.endsWith("@" + LOGIN_DOMAIN) ? s.slice(0, -(LOGIN_DOMAIN.length + 1)) : s; };

const sb = window.supabase.createClient(SB_URL, SB_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

/* ------------------------------------------------------------------ ÍCONES */
const IC = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  pdv: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
  pedidos: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>',
  caixa: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><circle cx="16" cy="14" r="1.5"/>',
  produtos: '<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
  estoque: '<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  financeiro: '<path d="M12 1v22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  clientes: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  fornecedores: '<rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  relatorios: '<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6" rx="1"/><rect x="12" y="8" width="3" height="10" rx="1"/><rect x="17" y="4" width="3" height="14" rx="1"/>',
  config: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>',
  zap: '<path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  up: '<path d="m23 6-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
  down: '<path d="m23 18-9.5-9.5-5 5L1 6"/><path d="M17 18h6v-6"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
  pix: '<path d="M12 2 22 12 12 22 2 12z"/><path d="m7.5 12 4.5-4.5 4.5 4.5-4.5 4.5z"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.3 1.7 1.5 2.8 2.5 2.8z"/>',
  crown: '<path d="m2 18 3-11 5 5 2-7 2 7 5-5 3 11z"/><path d="M2 21h20"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.7-4 3-9 3s-9-1.3-9-3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  barcode: '<path d="M3 5v14M7 5v14M11 5v14M14 5v14M18 5v14M21 5v14"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>',
  in: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
  out: '<path d="M12 21V9M7 14l5-5 5 5"/><path d="M5 3h14"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  truck: '<rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'
};
const icon = (n, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${IC[n] || ""}</svg>`;

/* ------------------------------------------------------------------ UTILS */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const n = (v) => { const x = Number(v); return Number.isFinite(x) ? x : 0; };
const brl = (v) => n(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const brlShort = (v) => {
  const x = n(v);
  if (Math.abs(x) >= 1e6) return "R$ " + (x / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "M";
  if (Math.abs(x) >= 1e3) return "R$ " + (x / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "k";
  return "R$ " + x.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
};
const int = (v) => Math.round(n(v)).toLocaleString("pt-BR");
const pct = (v, d = 0) => (Number.isFinite(v) ? v : 0).toLocaleString("pt-BR", { maximumFractionDigits: d, minimumFractionDigits: d }) + "%";
const DAY = 864e5;
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const addDays = (d, k) => { const x = startOfDay(d); x.setDate(x.getDate() + k); return x; };
const ymd = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
const fDate = (d) => d ? new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" }) : "—";
const fDateTime = (d) => d ? new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";
const fTime = (d) => d ? new Date(d).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "—";
const parseDateOnly = (s) => { if (!s) return null; const [y, m, d] = String(s).slice(0, 10).split("-").map(Number); return new Date(y, m - 1, d); };
const relTime = (d) => {
  if (!d) return "nunca";
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.round(diff / 60000);
  if (m < 1) return "agora";
  if (m < 60) return `há ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `há ${h} h`;
  const dd = Math.round(h / 24);
  if (dd < 31) return `há ${dd} dia${dd > 1 ? "s" : ""}`;
  const mo = Math.round(dd / 30);
  if (mo < 12) return `há ${mo} ${mo > 1 ? "meses" : "mês"}`;
  return `há ${Math.round(mo / 12)} ano(s)`;
};
const slug = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const cap = (s) => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1);
const digits = (s) => String(s || "").replace(/\D/g, "");
const waLink = (phone, msg = "") => {
  let d = digits(phone);
  if (!d) return "";
  if (d.length <= 11) d = "55" + d;
  return `https://wa.me/${d}${msg ? "?text=" + encodeURIComponent(msg) : ""}`;
};
const fmtPhone = (p) => {
  let d = digits(p);
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return p || "";
};
const shortId = (id) => "#" + String(id || "").replace(/-/g, "").slice(0, 6).toUpperCase();
const initials = (name) => String(name || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
const uid = () => Math.random().toString(36).slice(2, 9);
const sum = (arr, f) => arr.reduce((a, x) => a + n(f(x)), 0);
const groupBy = (arr, f) => arr.reduce((m, x) => { const k = f(x); (m[k] ||= []).push(x); return m; }, {});
const debounce = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const lsGet = (k, d) => { try { const v = localStorage.getItem("papato_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem("papato_" + k, JSON.stringify(v)); } catch {} };
const csvDownload = (name, rows) => {
  const out = rows.map((r) => r.map((c) => {
    const s = String(c ?? "");
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(";")).join("\n");
  const blob = new Blob(["\ufeff" + out], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
const nCsv = (v) => n(v).toFixed(2).replace(".", ",");

/* ------------------------------------------------------------------ CONSTANTES DE NEGÓCIO */
const STATUS = {
  pendente:   { label: "Pendente",   color: "amber",  step: 0 },
  confirmado: { label: "Confirmado", color: "blue",   step: 1 },
  separando:  { label: "Separando",  color: "violet", step: 2 },
  enviado:    { label: "Enviado",    color: "cyan",   step: 3 },
  concluido:  { label: "Concluído",  color: "green",  step: 4 },
  cancelado:  { label: "Cancelado",  color: "red",    step: -1 }
};
const statusPill = (s) => { const st = STATUS[s] || { label: s || "—", color: "gray" }; return `<span class="pill ${st.color}">${esc(st.label)}</span>`; };
const isValid = (c) => !["pendente", "cancelado"].includes(c.status);

const PAYMENTS = [
  { k: "PIX", ic: "pix" },
  { k: "Dinheiro", ic: "cash" },
  { k: "Débito", ic: "card" },
  { k: "Crédito", ic: "card" },
  { k: "Entrega", ic: "truck" },
  { k: "Fiado", ic: "clock" }
];
const ORIGENS = { site: { label: "Site", color: "blue" }, balcao: { label: "Balcão", color: "amber" }, whatsapp: { label: "WhatsApp", color: "green" } };
const origemPill = (o) => { const x = ORIGENS[o] || { label: o || "Site", color: "gray" }; return `<span class="pill nodot ${x.color}">${esc(x.label)}</span>`; };
const DEFAULT_CATS = ["sedas", "dichavadores", "piteiras", "cinzeiros", "bandejas", "acessorios"];
const CAT_ICON = { sedas: "📜", dichavadores: "⚙️", piteiras: "🍯", cinzeiros: "🔥", bandejas: "🍃", acessorios: "✨", isqueiros: "🔥", tabacos: "🍂", bongs: "💨", sedas_brancas: "📜" };
const DESP_CATS = ["Mercadoria", "Aluguel", "Energia", "Internet", "Marketing", "Embalagens", "Frete", "Salários", "Impostos", "Taxas", "Manutenção", "Retirada do dono", "Outros"];
const ENTR_CATS = ["Venda avulsa", "Aporte", "Serviço", "Outros"];
const CHART_COLORS = ["#ffb300", "#ff8a00", "#4ea8ff", "#3ddc84", "#b08cff", "#2fd6ee", "#ff5c61", "#ffd447", "#9b7b4a"];

/* ------------------------------------------------------------------ ESTADO */
const S = {
  user: null,
  isAdmin: false,
  schema: {},
  produtos: [], compras: [], clientes: [], fornecedores: [], lancamentos: [],
  sessoes: [], caixaMovs: [], estMovs: [], admins: [],
  cfg: { meta_mensal: 6000, taxa_credito: 4.99, taxa_debito: 1.99, taxa_pix: 0, whatsapp_loja: "5571992132664", loja_nome: "Papato Tabacaria" },
  view: "dashboard",
  dashPeriod: lsGet("dashPeriod", "mes"),
  cart: [],
  pdv: { cat: "todas", q: "", pay: "PIX", desc: "", descTipo: "R$", recebido: "", cliente: "", obs: "" },
  ped: { status: "todos", origem: "todas", periodo: "30", q: "" },
  prod: { q: "", cat: "todas", sort: "nome", mode: lsGet("prodMode", "grid") },
  est: { q: "", movTipo: "todos" },
  fin: { periodo: "mes", tipo: "todos" },
  cli: { q: "", seg: "todos" },
  rel: { from: ymd(new Date(new Date().getFullYear(), new Date().getMonth(), 1)), to: ymd(new Date()) },
  live: false,
  lastLoad: null
};
const prodById = (id) => S.produtos.find((p) => String(p.id) === String(id));
const cliById = (id) => S.clientes.find((c) => String(c.id) === String(id));
const fornById = (id) => S.fornecedores.find((f) => String(f.id) === String(id));
const sessaoAberta = () => S.sessoes.find((s) => s.status === "aberto") || null;
const cats = () => {
  const set = new Set(DEFAULT_CATS);
  S.produtos.forEach((p) => p.categoria && set.add(p.categoria));
  return [...set];
};
const CAT_LABEL = { acessorios: "Acessórios", isqueiros: "Isqueiros", tabacos: "Tabacos" };
const catLabel = (c) => CAT_LABEL[c] || cap(String(c || "").replace(/_/g, " "));
const prodIcon = (p) => p?.icon && p.icon !== "🍯" ? p.icon : (CAT_ICON[p?.categoria] || "🍯");
const thumb = (p, cls = "thumb") => `<div class="${cls}">${p?.imagem ? `<img src="${esc(p.imagem)}" alt="" loading="lazy" onerror="this.remove()">` : esc(prodIcon(p))}</div>`;

const RENDER = {};

/* ------------------------------------------------------------------ TOAST & MODAL / DRAWER */
function toast(title, msg = "", type = "info", ms = 4200) {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  const ic = type === "ok" ? "check" : type === "err" ? "alert" : type === "order" ? "bell" : "info";
  el.innerHTML = `<div class="t-ic">${icon(ic)}</div><div><b>${esc(title)}</b>${msg ? `<p>${esc(msg)}</p>` : ""}</div>`;
  const box = $("#toasts");
  if (box) box.appendChild(el);
  const kill = () => { el.classList.add("out"); setTimeout(() => el.remove(), 380); };
  el.addEventListener("click", kill);
  setTimeout(kill, ms);
}
const errMsg = (e) => {
  const m = e?.message || String(e || "Erro desconhecido");
  if (/schema cache|does not exist|PGRST20[25]|42883|42P01/.test(m + (e?.code || ""))) return "Estrutura do banco incompleta — rode o arquivo sql/01_estrutura.sql no Supabase.";
  if (/row-level security|permission denied|42501/.test(m + (e?.code || ""))) return "Sem permissão — confira se seu e-mail está em painel_admins (sql/01_estrutura.sql).";
  if (/Failed to fetch|NetworkError/.test(m)) return "Sem conexão com a internet / Supabase.";
  return m;
};

const overlay = $("#overlay");
function openModal({ title, body, foot = "", size = "", onOpen }) {
  const m = $("#modal");
  if (!m) return;
  m.className = "modal " + size;
  m.innerHTML = `<div class="modal-head"><h3>${title}</h3><button class="icon-btn" data-act="closeModal" aria-label="Fechar">${icon("x")}</button></div>
    <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ""}`;
  requestAnimationFrame(() => { m.classList.add("show"); overlay && overlay.classList.add("show"); });
  onOpen && onOpen(m);
  return m;
}
function closeModal() {
  const m = $("#modal");
  if (m) m.classList.remove("show");
  if (overlay && !$("#drawer")?.classList.contains("show")) overlay.classList.remove("show");
}
function openDrawer(html) {
  const d = $("#drawer");
  if (!d) return;
  d.innerHTML = html;
  requestAnimationFrame(() => { d.classList.add("show"); overlay && overlay.classList.add("show"); });
}
function closeDrawer() {
  const d = $("#drawer");
  if (d) d.classList.remove("show");
  if (overlay && !$("#modal")?.classList.contains("show")) overlay.classList.remove("show");
}
overlay && overlay.addEventListener("click", () => { if ($("#modal")?.classList.contains("show")) closeModal(); else closeDrawer(); });

function confirmBox(title, text, { ok = "Confirmar", danger = false } = {}) {
  return new Promise((resolve) => {
    openModal({
      title, size: "small",
      body: `<p class="muted" style="line-height:1.6">${text}</p>`,
      foot: `<button class="btn btn-ghost" data-cb="0">Voltar</button><button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-cb="1">${esc(ok)}</button>`,
      onOpen: (m) => m.querySelectorAll("[data-cb]").forEach((b) => b.addEventListener("click", () => { closeModal(); resolve(b.dataset.cb === "1"); }, { once: true }))
    });
  });
}
function promptBox(title, label, { value = "", type = "text", placeholder = "", ok = "Salvar" } = {}) {
  return new Promise((resolve) => {
    openModal({
      title, size: "small",
      body: `<div class="field"><label>${esc(label)}</label><input class="input" id="pbInput" type="${type}" step="0.01" value="${esc(value)}" placeholder="${esc(placeholder)}"></div>`,
      foot: `<button class="btn btn-ghost" data-pb="0">Cancelar</button><button class="btn btn-primary" data-pb="1">${esc(ok)}</button>`,
      onOpen: (m) => {
        const inp = m.querySelector("#pbInput");
        const done = (v) => { closeModal(); resolve(v); };
        m.querySelector('[data-pb="0"]').onclick = () => done(null);
        m.querySelector('[data-pb="1"]').onclick = () => done(inp.value);
        inp.addEventListener("keydown", (e) => e.key === "Enter" && done(inp.value));
      }
    });
  });
}

const compraCliente = (c) => c?.cliente_nome || c?.cliente || c?.nome_cliente || c?.nome || "Cliente";
const compraZap = (c) => c?.whatsapp || c?.telefone || c?.celular || c?.zap || "";

/* ------------------------------------------------------------------ AUTH & DATA LOADER */
async function ensureAuthUI() {
  const { data: { session } } = await sb.auth.getSession();
  S.user = session?.user || null;
  if (!S.user && !$("#loginBox")) {
    const loginWrap = document.createElement("div");
    loginWrap.id = "loginBox";
    loginWrap.style.cssText = "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(10,10,12,.92);padding:16px";
    loginWrap.innerHTML = `
      <div class="card" style="width:100%;max-width:380px;padding:22px">
        <div class="card-title" style="margin-bottom:12px"><span class="ic">${icon("lock")}</span>Papato Gestão • Entrar</div>
        <div class="field"><label>Usuário ou e-mail</label><input class="input" id="lgUser" placeholder="papato" autofocus></div>
        <div class="field mt"><label>Senha</label><input class="input" id="lgPass" type="password" placeholder="••••••••"></div>
        <button class="btn btn-primary btn-block mt" id="lgBtn">${icon("key")} Entrar no painel</button>
        <p class="hint mt" id="lgErr" style="color:var(--red)"></p>
      </div>`;
    document.body.appendChild(loginWrap);
    $("#lgBtn").onclick = async () => {
      const u = $("#lgUser").value.trim(), p = $("#lgPass").value;
      const email = userToEmail(u);
      const { data, error } = await sb.auth.signInWithPassword({ email, password: p });
      if (error) { $("#lgErr").textContent = error.message; return; }
      S.user = data.user;
      loginWrap.remove();
      await reload("compras", "produtos", "clientes", "fornecedores");
      renderView();
    };
  }
}

async function reload(...tables) {
  const targets = tables.length ? tables : ["compras", "produtos", "clientes"];
  for (const t of targets) {
    if (t === "compras") {
      const { data, error } = await sb.from("compras").select("*").order("created_at", { ascending: false }).limit(500);
      if (!error && Array.isArray(data)) {
        S.compras = data.map((row) => ({
          ...row,
          dt: new Date(row.created_at || row.data || Date.now()),
          itens: Array.isArray(row.itens) ? row.itens : [],
          total: n(row.total),
          custo: n(row.custo),
          desconto: n(row.desconto),
          qtd: n(row.qtd || (Array.isArray(row.itens) ? row.itens.reduce((a, i) => a + n(i.qtd || 1), 0) : 0))
        }));
      }
    } else if (t === "produtos") {
      const { data, error } = await sb.from("produtos").select("*");
      if (!error && Array.isArray(data)) {
        S.produtos = data.map((p) => ({
          ...p,
          preco: n(p.preco),
          custo: n(p.custo),
          estoque: n(p.estoque),
          minimo: n(p.minimo ?? 3)
        }));
      }
    } else if (t === "clientes") {
      const { data, error } = await sb.from("clientes").select("*");
      if (!error && Array.isArray(data)) S.clientes = data;
    } else if (t === "fornecedores") {
      const { data, error } = await sb.from("fornecedores").select("*");
      if (!error && Array.isArray(data)) S.fornecedores = data;
    }
  }
  renderView();
}

function renderView() {
  const host = $("#view-pedidos") || $("#app") || $("main") || document.body;
  if (RENDER[S.view]) RENDER[S.view](host);
  else if (RENDER.pedidos) RENDER.pedidos(host);
}

const kpi = ({ label, value, fmt = "brl", ic = "flame", foot = "", color = "" }) => {
  const txt = fmt === "int" ? int(value) : fmt === "pct" ? pct(value, 1) : brl(value);
  return `<div class="card kpi"><div class="kpi-top"><span>${esc(label)}</span><i style="${color ? `background:${color}` : ""}">${icon(ic)}</i></div><div class="kpi-val">${esc(txt)}</div>${foot ? `<div class="kpi-foot">${esc(foot)}</div>` : ""}</div>`;
};
const emptyState = (msg, ic = "inbox") => `<div class="empty">${icon(ic)}<p>${msg}</p></div>`;
const soldUnits = (prodId, days = 30) => {
  const since = addDays(new Date(), -days);
  return sum(S.compras.filter((c) => c.dt >= since && isValid(c)), (c) =>
    sum((c.itens || []).filter((i) => String(i.id) === String(prodId)), (i) => i.qtd || 1)
  );
};
const sugestao = (p) => Math.max(1, (p.minimo || 3) * 2 - n(p.estoque));

/* =================================================================== PEDIDOS (EDITAR DIRETO NA LISTA + GAVETA + EXCLUIR) */
function recalcOrderTotals(itens, desconto = 0) {
  const safeItens = Array.isArray(itens) ? itens : [];
  const sub = safeItens.reduce((acc, it) => {
    const qtd = Math.max(1, Math.round(n(it.qtd ?? it.quantidade ?? it.qty ?? 1)));
    const preco = Math.max(0, n(it.preco ?? it.price ?? it.valor ?? 0));
    return acc + qtd * preco;
  }, 0);
  const custo = safeItens.reduce((acc, it) => {
    const qtd = Math.max(1, Math.round(n(it.qtd ?? it.quantidade ?? it.qty ?? 1)));
    const cUnit = Math.max(0, n(it.custo ?? it.cost ?? 0));
    return acc + qtd * cUnit;
  }, 0);
  const qtdTotal = safeItens.reduce((acc, it) => acc + Math.max(1, Math.round(n(it.qtd ?? it.quantidade ?? it.qty ?? 1))), 0);
  const desc = Math.max(0, n(desconto));
  const total = Math.max(0, sub - desc);
  return { sub, custo, qtdTotal, total };
}

RENDER.pedidos = (el) => {
  const f = S.ped;
  const since = f.periodo === "tudo" ? new Date(0) : addDays(new Date(), -n(f.periodo));
  const base = S.compras.filter((c) => c.dt >= since && (f.origem === "todas" || c.origem === f.origem));
  const q = norm(f.q);
  const list = base.filter((c) => (f.status === "todos" || c.status === f.status) && (!q || norm(shortId(c.id) + " " + compraCliente(c) + " " + compraZap(c) + " " + (c.itens || []).map((i) => i.nome).join(" ")).includes(q)));
  const counts = groupBy(base, (c) => c.status);
  const valid = base.filter(isValid);
  el.innerHTML = `
  <div class="grid g-kpi mb">
    ${kpi({ label: "Pedidos no período", value: base.length, fmt: "int", ic: "pedidos", foot: `${valid.length} confirmados` })}
    ${kpi({ label: "Aguardando", value: sum(base.filter((c) => c.status === "pendente"), (c) => c.total), ic: "clock", foot: `${(counts.pendente || []).length} pendente(s)`, color: "rgba(255,180,0,.22)" })}
    ${kpi({ label: "Faturado", value: sum(valid, (c) => c.total), ic: "flame", foot: "confirmados + concluídos", color: "rgba(61,220,132,.2)" })}
    ${kpi({ label: "Cancelados", value: sum(counts.cancelado || [], (c) => c.total), ic: "x", foot: `${(counts.cancelado || []).length} pedido(s)`, color: "rgba(255,92,97,.2)" })}
  </div>
  <div class="card">
    <div class="toolbar">
      <div class="input-wrap grow">${icon("search")}<input class="input" id="pedQ" value="${esc(f.q)}" placeholder="Buscar por cliente, número, produto…"></div>
      <select class="input" id="pedOrig" style="width:auto"><option value="todas">Todas as origens</option><option value="site" ${f.origem === "site" ? "selected" : ""}>Site</option><option value="balcao" ${f.origem === "balcao" ? "selected" : ""}>Balcão</option></select>
      <select class="input" id="pedPer" style="width:auto">${[["1", "Hoje"], ["7", "7 dias"], ["30", "30 dias"], ["90", "90 dias"], ["tudo", "Tudo"]].map(([k, l]) => `<option value="${k}" ${f.periodo === k ? "selected" : ""}>${l}</option>`).join("")}</select>
      <button class="btn" data-act="exportPedidos">${icon("download")} CSV</button>
    </div>
    <div class="chips mb">${[["todos", "Todos", base.length], ...Object.entries(STATUS).map(([k, v]) => [k, v.label, (counts[k] || []).length])].map(([k, l, c]) => `<button class="chip ${f.status === k ? "on" : ""}" data-act="pedStatus" data-s="${k}">${l}<b>${c}</b></button>`).join("")}</div>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>Pedido</th><th>Data</th><th>Cliente</th><th>Origem</th><th>Itens</th><th>Pagamento</th><th class="num">Total</th><th>Status</th><th>Ações</th></tr></thead><tbody>
    ${list.slice(0, 200).map((c) => {
      const zap = compraZap(c);
      return `<tr class="click" data-act="openOrder" data-id="${esc(c.id)}">
      <td class="strong">${shortId(c.id)}</td>
      <td class="muted">${fDateTime(c.dt)}</td>
      <td>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <span>${esc(compraCliente(c))}</span>
          <button class="btn btn-xs" type="button" data-act="editOrderDirect" data-id="${esc(c.id)}" title="Editar pedido" onclick="event.stopPropagation()">${icon("edit")} Editar</button>
          ${c.status !== "cancelado" ? `<button class="btn btn-xs btn-ghost" type="button" data-act="cancelOrder" data-id="${esc(c.id)}" title="Cancelar pedido" onclick="event.stopPropagation()">${icon("x")}</button>` : ""}
          <button class="btn btn-xs btn-danger" type="button" data-act="deleteOrder" data-id="${esc(c.id)}" title="Excluir pedido" onclick="event.stopPropagation()">${icon("trash")}</button>
        </div>
        ${zap ? `<div class="dim" style="font-size:.76rem">${esc(fmtPhone(zap))}</div>` : ""}
      </td>
      <td>${origemPill(c.origem)}</td>
      <td class="muted" style="max-width:240px">${(c.itens || []).length ? esc((c.itens || []).slice(0, 2).map((i) => `${i.qtd}x ${i.nome}`).join(", ")) + ((c.itens || []).length > 2 ? ` +${(c.itens || []).length - 2}` : "") : `${c.qtd} item(ns)`}</td>
      <td>${esc(c.forma_pagamento || "—")}</td>
      <td class="num strong">${brl(c.total)}</td>
      <td>${statusPill(c.status)}</td>
      <td>
        <div class="actions">
          <button class="btn btn-xs" type="button" data-act="editOrderDirect" data-id="${esc(c.id)}" title="Editar pedido" onclick="event.stopPropagation()">${icon("edit")}</button>
          ${zap ? `<a class="btn btn-xs btn-green" href="${waLink(zap, `Salve, ${compraCliente(c)}! 🍯 Aqui é da Papato Tabacaria sobre seu pedido ${shortId(c.id)}.`)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${icon("zap")}</a>` : ""}
        </div>
      </td>
    </tr>`;
    }).join("") || `<tr><td colspan="9">${emptyState("Nenhum pedido com esses filtros")}</td></tr>`}
    </tbody></table></div>
    ${list.length > 200 ? `<p class="hint mt">Mostrando 200 de ${list.length}. Use os filtros para refinar.</p>` : ""}
  </div>`;
  const qi = $("#pedQ", el);
  if (qi) qi.addEventListener("input", debounce(() => { S.ped.q = qi.value; RENDER.pedidos(el); const x = $("#pedQ", el); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }, 250));
  const po = $("#pedOrig", el);
  if (po) po.onchange = (e) => { S.ped.origem = e.target.value; RENDER.pedidos(el); };
  const pp = $("#pedPer", el);
  if (pp) pp.onchange = (e) => { S.ped.periodo = e.target.value; RENDER.pedidos(el); };
};

function openOrder(id, focusField = null) {
  const c = S.compras.find((x) => String(x.id) === String(id));
  if (!c) return;

  const steps = ["pendente", "confirmado", "separando", "enviado", "concluido"];
  const cur = STATUS[c.status]?.step ?? 0;
  const zap = compraZap(c);
  const msgs = {
    confirmar: `Salve, ${compraCliente(c)}! 🍯 Recebemos seu pedido ${shortId(c.id)} (${brl(c.total)}). Já já confirmo a entrega/retirada com você!`,
    saiu: `Salve, ${compraCliente(c)}! 🛵 Seu pedido ${shortId(c.id)} saiu pra entrega. Qualquer coisa chama aqui!`,
    pronto: `Salve, ${compraCliente(c)}! ✅ Seu pedido ${shortId(c.id)} tá separado e pronto pra retirada na Papato.`
  };

  let editItens = (Array.isArray(c.itens) ? c.itens : []).map((i) => {
    const prod = prodById(i.id || i.produto_id);
    const qtd = Math.max(1, Math.round(n(i.qtd ?? i.quantidade ?? i.qty ?? 1)));
    const preco = Math.max(0, n(i.preco ?? i.price ?? i.valor ?? prod?.preco ?? 0));
    const custo = Math.max(0, n(i.custo ?? i.cost ?? prod?.custo ?? 0));
    return {
      id: i.id ?? i.produto_id ?? prod?.id ?? uid(),
      nome: i.nome || i.name || prod?.nome || "Produto",
      categoria: i.categoria || prod?.categoria || "acessorios",
      qtd,
      preco,
      custo,
      subtotal: qtd * preco
    };
  });

  openDrawer(`
    <div class="modal-head"><h3>Pedido ${shortId(c.id)}</h3>${statusPill(c.status)}<button class="icon-btn" data-act="closeDrawer">${icon("x")}</button></div>
    <div class="modal-body">
      ${c.status !== "cancelado"
        ? `<div class="stepper">${steps.map((s, i) => `<div class="${i <= cur ? "done" : ""}"><i></i>${STATUS[s].label}</div>`).join("")}</div>`
        : `<div class="banner" style="margin-bottom:14px">${icon("x")}<div><b>Pedido cancelado</b><p>${esc(c.observacao || "")}</p></div></div>`}

      <dl class="kv">
        <dt>Data</dt><dd>${c.dt.toLocaleString("pt-BR")}</dd>
        <dt>Origem</dt><dd>${origemPill(c.origem)}</dd>
        <dt>Cliente</dt><dd id="ordCliPreview">${esc(compraCliente(c))}</dd>
        ${zap ? `<dt>WhatsApp</dt><dd><a href="${waLink(zap)}" target="_blank" rel="noopener">${esc(fmtPhone(zap))}</a></dd>` : ""}
        <dt>Pagamento</dt><dd>${esc(c.forma_pagamento || "a definir")}</dd>
        ${n(c.desconto) ? `<dt>Desconto</dt><dd class="neg">− ${brl(c.desconto)}</dd>` : ""}
        <dt>Total</dt><dd class="honey-t" id="ordTotalPreview" style="font-family:var(--font-display);font-size:1.3rem">${brl(c.total)}</dd>
        <dt>Lucro estimado</dt><dd class="pos" id="ordLucroPreview">${(() => {
          const t = recalcOrderTotals(editItens, c.desconto);
          const lucro = t.total - t.custo;
          return `${brl(lucro)} (${pct(t.total > 0 ? (lucro / t.total) * 100 : 0)})`;
        })()}</dd>
      </dl>

      <div class="card mt" style="padding:12px">
        <div class="card-head" style="margin-bottom:8px">
          <div class="card-title">Itens do pedido (editável)</div>
          <span class="dim" id="ordQtdBadge" style="font-size:.78rem"></span>
        </div>
        <div id="ordItensBox"></div>
        <div class="form-grid mt" style="grid-template-columns:1fr auto;gap:8px;align-items:end">
          <div class="field" style="margin:0">
            <label>Adicionar produto</label>
            <select class="input" id="ordAddProd">
              <option value="">Escolha um produto…</option>
              ${S.produtos.map((p) => `<option value="${esc(p.id)}">${esc(p.nome)} (${brl(p.preco)})</option>`).join("")}
            </select>
          </div>
          <button class="btn btn-sm" type="button" id="ordAddProdBtn">${icon("plus")} Adicionar</button>
        </div>
      </div>

      <div class="form-grid mt">
        <div class="field full">
          <label>Nome do cliente</label>
          <input class="input" id="ordCliente" value="${esc(compraCliente(c))}" placeholder="Nome do cliente">
        </div>
        <div class="field">
          <label>Status</label>
          <select class="input" id="ordStatus">
            ${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${c.status === k ? "selected" : ""}>${v.label}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label>Forma de pagamento</label>
          <select class="input" id="ordPay">
            <option value="">a definir</option>
            ${PAYMENTS.map((p) => `<option ${c.forma_pagamento === p.k ? "selected" : ""}>${p.k}</option>`).join("")}
          </select>
        </div>
      </div>

      <button class="btn btn-primary btn-block mt" type="button" id="ordSaveFullBtn" data-id="${c.id}">${icon("check")} Salvar alterações do pedido</button>

      ${zap ? `<div class="field mt"><label>Mensagens rápidas</label><div class="chips">
        <a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="${waLink(zap, msgs.confirmar)}">${icon("zap")} Recebido</a>
        <a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="${waLink(zap, msgs.pronto)}">${icon("zap")} Pronto p/ retirar</a>
        <a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="${waLink(zap, msgs.saiu)}">${icon("zap")} Saiu p/ entrega</a></div></div>` : ""}
    </div>
    <div class="modal-foot">
      <button class="btn btn-danger left" type="button" data-act="deleteOrder" data-id="${c.id}">${icon("trash")} Excluir</button>
      ${c.status !== "cancelado" ? `<button class="btn btn-ghost" type="button" data-act="cancelOrder" data-id="${c.id}">${icon("x")} Cancelar</button>` : ""}
      <button class="btn" type="button" data-act="printOrder" data-id="${c.id}">${icon("print")} Imprimir</button>
    </div>
  `);

  const drawer = $("#drawer");
  const renderItens = () => {
    const t = recalcOrderTotals(editItens, c.desconto);
    const lucro = t.total - t.custo;
    $("#ordQtdBadge", drawer).textContent = `${t.qtdTotal} un • Subtotal ${brl(t.sub)}`;
    $("#ordTotalPreview", drawer).textContent = brl(t.total);
    $("#ordLucroPreview", drawer).textContent = `${brl(lucro)} (${pct(t.total > 0 ? (lucro / t.total) * 100 : 0)})`;

    $("#ordItensBox", drawer).innerHTML = editItens.length
      ? `<table class="tbl"><tbody>${editItens.map((it, idx) => {
          const p = prodById(it.id);
          return `<tr>
            <td>
              <div class="prod-cell" style="min-width:0">
                ${thumb(p || { categoria: it.categoria })}
                <div>
                  <b>${esc(it.nome)}</b>
                  <div class="dim" style="font-size:.75rem">${brl(it.preco)} un</div>
                </div>
              </div>
            </td>
            <td class="num" style="white-space:nowrap">
              <div class="actions">
                <button class="btn btn-xs" type="button" data-ord-act="dec" data-idx="${idx}">${icon("minus")}</button>
                <span class="strong" style="min-width:22px;text-align:center">${it.qtd}x</span>
                <button class="btn btn-xs" type="button" data-ord-act="inc" data-idx="${idx}">${icon("plus")}</button>
                <button class="btn btn-xs btn-danger" type="button" data-ord-act="rm" data-idx="${idx}">${icon("trash")}</button>
              </div>
            </td>
            <td class="num strong">${brl(it.qtd * it.preco)}</td>
          </tr>`;
        }).join("")}</tbody></table>`
      : `<p class="muted" style="font-size:.86rem">Nenhum item neste pedido. Use o seletor abaixo para adicionar.</p>`;

    $$("[data-ord-act]", drawer).forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.idx);
        const act = btn.dataset.ordAct;
        if (act === "inc") {
          editItens[idx].qtd += 1;
          editItens[idx].subtotal = editItens[idx].qtd * editItens[idx].preco;
        } else if (act === "dec") {
          if (editItens[idx].qtd > 1) {
            editItens[idx].qtd -= 1;
            editItens[idx].subtotal = editItens[idx].qtd * editItens[idx].preco;
          } else {
            editItens.splice(idx, 1);
          }
        } else if (act === "rm") {
          editItens.splice(idx, 1);
        }
        renderItens();
      };
    });
  };

  renderItens();

  $("#ordCliente", drawer)?.addEventListener("input", (e) => {
    const prev = $("#ordCliPreview", drawer);
    if (prev) prev.textContent = e.target.value.trim() || "Cliente";
  });

  $("#ordAddProdBtn", drawer)?.addEventListener("click", () => {
    const sel = $("#ordAddProd", drawer);
    const prod = prodById(sel?.value);
    if (!prod) return toast("Selecione um produto", "", "err");
    const existente = editItens.find((x) => String(x.id) === String(prod.id));
    if (existente) {
      existente.qtd += 1;
      existente.subtotal = existente.qtd * existente.preco;
    } else {
      editItens.push({
        id: prod.id,
        nome: prod.nome,
        categoria: prod.categoria || "acessorios",
        qtd: 1,
        preco: n(prod.preco),
        custo: n(prod.custo),
        subtotal: n(prod.preco)
      });
    }
    renderItens();
  });

  $("#ordSaveFullBtn", drawer)?.addEventListener("click", () => saveOrder(id, editItens));

  if (focusField === "cliente") {
    setTimeout(() => { const el = $("#ordCliente", drawer); if (el) { el.focus(); el.select(); } }, 60);
  }
}

async function saveOrder(id, customItens = null) {
  const c = S.compras.find((x) => String(x.id) === String(id));
  const status = $("#ordStatus")?.value || c?.status || "concluido";
  const pay = $("#ordPay")?.value || null;
  const clienteInput = $("#ordCliente")?.value?.trim();

  const itensFinais = Array.isArray(customItens)
    ? customItens.map((i) => ({
        id: i.id,
        nome: i.nome,
        categoria: i.categoria,
        qtd: Math.max(1, Math.round(n(i.qtd))),
        preco: Math.max(0, n(i.preco)),
        custo: Math.max(0, n(i.custo)),
        subtotal: Math.max(1, Math.round(n(i.qtd))) * Math.max(0, n(i.preco))
      }))
    : (c?.itens || []);

  const t = recalcOrderTotals(itensFinais, c?.desconto || 0);
  const payload = {
    status,
    forma_pagamento: pay,
    itens: itensFinais,
    total: t.total,
    custo: t.custo,
    qtd: t.qtdTotal
  };

  if (clienteInput) {
    if (c && Object.prototype.hasOwnProperty.call(c, "cliente_nome")) payload.cliente_nome = clienteInput;
    else if (c && Object.prototype.hasOwnProperty.call(c, "cliente")) payload.cliente = clienteInput;
    else payload.cliente_nome = clienteInput;
  }

  let { error } = await sb.from("compras").update(payload).eq("id", id);
  if (error && /column|schema cache/i.test(error.message || "")) {
    const fallback = { status, forma_pagamento: pay, itens: itensFinais, total: t.total };
    if (clienteInput) fallback.cliente = clienteInput;
    const retry = await sb.from("compras").update(fallback).eq("id", id);
    error = retry.error;
  }

  if (error) return toast("Erro ao salvar", errMsg(error), "err");
  toast("Pedido atualizado", `${shortId(id)} • ${brl(t.total)}`, "ok");
  closeDrawer();
  reload("compras", "produtos", "clientes");
}

async function deleteOrder(id) {
  const ok = await confirmBox(
    "Excluir pedido " + shortId(id),
    "Esse pedido será apagado permanentemente da tabela <b>compras</b>. Deseja continuar?",
    { ok: "Excluir pedido", danger: true }
  );
  if (!ok) return;
  const { error } = await sb.from("compras").delete().eq("id", id);
  if (error) return toast("Erro ao excluir", errMsg(error), "err");
  toast("Pedido excluído", shortId(id), "ok");
  closeDrawer();
  reload("compras", "clientes");
}

async function cancelOrder(id) {
  const c = S.compras.find((x) => String(x.id) === String(id));
  const motivo = await promptBox("Cancelar pedido " + shortId(id), "Motivo (aparece no histórico)", { placeholder: "ex: cliente desistiu", ok: "Cancelar pedido" });
  if (motivo === null) return;
  const { error } = await sb.rpc("cancelar_pedido", { p_id: id, p_motivo: motivo || null });
  if (error) {
    const { error: updErr } = await sb.from("compras").update({ status: "cancelado", observacao: motivo || null }).eq("id", id);
    if (updErr) return toast("Erro ao cancelar", errMsg(error), "err");
  }
  toast("Pedido cancelado", c?.itens?.length ? "Pedido marcado como cancelado." : "Pedido cancelado.", "ok", 5000);
  closeDrawer();
  reload("compras", "produtos");
}

/* =================================================================== ESTOQUE (SEM HISTÓRICO DE MOVIMENTAÇÕES) */
RENDER.estoque = (el) => {
  const ps = S.produtos;
  const low = ps.filter((p) => p.estoque <= p.minimo).sort((a, b) => a.estoque - b.estoque);
  const units = sum(ps, (p) => Math.max(0, p.estoque));
  const q = norm(S.est.q);
  const rows = ps.filter((p) => !q || norm(p.nome + p.categoria).includes(q)).map((p) => {
    const s30 = soldUnits(p.id, 30), perDay = s30 / 30;
    return { p, s30, cobertura: perDay > 0 ? p.estoque / perDay : Infinity };
  }).sort((a, b) => a.cobertura - b.cobertura);
  const byForn = groupBy(low, (p) => p.fornecedor_id || "sem");

  el.innerHTML = `
  <div class="grid g-kpi mb">
    ${kpi({ label: "Unidades em estoque", value: units, fmt: "int", ic: "estoque", foot: `${ps.length} produtos` })}
    ${kpi({ label: "Valor a custo", value: sum(ps, (p) => p.custo * Math.max(0, p.estoque)), ic: "cash", foot: ps.some((p) => !p.custo) ? "⚠ há produtos sem custo" : "dinheiro parado na prateleira" })}
    ${kpi({ label: "Valor de venda", value: sum(ps, (p) => p.preco * Math.max(0, p.estoque)), ic: "flame", foot: "se vender tudo", color: "rgba(61,220,132,.2)" })}
    ${kpi({ label: "Abaixo do mínimo", value: low.length, fmt: "int", ic: "alert", foot: `${ps.filter((p) => p.estoque <= 0).length} zerado(s)`, color: "rgba(255,92,97,.22)" })}
  </div>
  <div class="grid g-12">
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("truck")}</span>Reposição sugerida</div>${low.length ? `<button class="btn btn-xs" data-act="copyRepo">${icon("copy")} copiar lista</button>` : ""}</div>
      ${low.length ? Object.entries(byForn).map(([fid, items]) => { const f = fornById(fid); const msg = `Salve${f?.contato ? ", " + f.contato : ""}! Aqui é da Papato Tabacaria. Quero repor:

${items.map((p) => `• ${sugestao(p)}x ${p.nome}`).join("
")}

Consegue me passar valor e prazo?`;
        return `<div class="mb"><div class="li" style="border:0;padding-bottom:4px"><div class="li-main"><b>${esc(f?.nome || "Sem fornecedor definido")}</b><span>${items.length} produto(s)</span></div>${f?.whatsapp ? `<a class="btn btn-xs btn-green" target="_blank" rel="noopener" href="${waLink(f.whatsapp, msg)}">${icon("zap")} pedir</a>` : ""}</div>
        ${items.map((p) => `<div class="li"><div class="li-main"><b>${esc(p.nome)}</b><span>tem ${p.estoque} • mínimo ${p.minimo}</span></div><div class="li-end"><b class="honey-t">+${sugestao(p)}</b><div><button class="btn btn-xs" data-act="stockMove" data-id="${esc(p.id)}" data-t="entrada">dar entrada</button></div></div></div>`).join("")}</div>`; }).join("")
        : emptyState("Tudo acima do mínimo 🔥", "check")}
    </div>
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("estoque")}</span>Posição de estoque <small>ordenado por cobertura</small></div><div class="input-wrap" style="width:220px">${icon("search")}<input class="input input-sm" id="estQ" value="${esc(S.est.q)}" placeholder="Filtrar…"></div></div>
      <div class="table-wrap"><table class="tbl"><thead><tr><th>Produto</th><th>Nível</th><th class="num">Atual</th><th class="num">Mín.</th><th class="num">Vend. 30d</th><th class="num">Cobertura</th><th></th></tr></thead><tbody>
      ${rows.map(({ p, s30, cobertura }) => { const cap = Math.max(p.minimo * 3, p.estoque, 1); return `<tr>
        <td><div class="prod-cell">${thumb(p)}<div><b>${esc(p.nome)}</b><div class="dim" style="font-size:.74rem">${esc(catLabel(p.categoria))}</div></div></div></td>
        <td style="min-width:120px"><div class="stockbar ${p.estoque <= p.minimo ? "low" : p.estoque >= p.minimo * 2 ? "ok" : ""}"><i style="width:${Math.min(100, (p.estoque / cap) * 100)}%"></i><span class="min" style="left:${(p.minimo / cap) * 100}%"></span></div></td>
        <td class="num strong ${p.estoque <= p.minimo ? "neg" : ""}">${p.estoque}</td><td class="num muted">${p.minimo}</td><td class="num">${s30}</td>
        <td class="num ${cobertura < 7 ? "neg" : cobertura < 15 ? "honey-t" : "muted"}">${cobertura === Infinity ? "—" : Math.round(cobertura) + " dias"}</td>
        <td><div class="actions"><button class="btn btn-xs btn-green" data-act="stockMove" data-id="${esc(p.id)}" data-t="entrada" title="Entrada">${icon("in")}</button><button class="btn btn-xs btn-danger" data-act="stockMove" data-id="${esc(p.id)}" data-t="perda" title="Perda">${icon("out")}</button><button class="btn btn-xs" data-act="stockMove" data-id="${esc(p.id)}" data-t="ajuste" title="Ajustar contagem">${icon("edit")}</button></div></td></tr>`; }).join("") || `<tr><td colspan="7">${emptyState("Nenhum produto")}</td></tr>`}
      </tbody></table></div>
    </div>
  </div>`;
  const qi = $("#estQ", el);
  if (qi) qi.addEventListener("input", debounce(() => { S.est.q = qi.value; RENDER.estoque(el); const x = $("#estQ", el); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }, 250));
};

/* ------------------------------------------------------------------ EVENT DELEGATION & BOOT */
const ACTIONS = {
  closeModal,
  closeDrawer,
  openOrder: (b) => openOrder(b.dataset.id),
  editOrderDirect: (b) => openOrder(b.dataset.id, "cliente"),
  saveOrder: (b) => saveOrder(b.dataset.id),
  cancelOrder: (b) => cancelOrder(b.dataset.id),
  deleteOrder: (b) => deleteOrder(b.dataset.id),
  pedStatus: (b) => { S.ped.status = b.dataset.s; renderView(); },
  exportPedidos: () => {
    csvDownload(`papato-pedidos-${ymd(new Date())}.csv`, [
      ["Pedido", "Data", "Cliente", "WhatsApp", "Origem", "Status", "Pagamento", "Total"],
      ...S.compras.map((c) => [shortId(c.id), c.dt.toLocaleString("pt-BR"), compraCliente(c), compraZap(c), c.origem, c.status, c.forma_pagamento || "", nCsv(c.total)])
    ]);
  },
  copyRepo: async () => {
    const low = S.produtos.filter((p) => p.estoque <= p.minimo);
    const txt = "Reposição Papato:\n" + low.map((p) => `• ${sugestao(p)}x ${p.nome} (tem ${p.estoque})`).join("\n");
    try { await navigator.clipboard.writeText(txt); toast("Lista copiada", "Cole no WhatsApp do fornecedor", "ok"); }
    catch { toast("Não deu pra copiar", "", "err"); }
  }
};

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (ACTIONS[act]) {
    e.preventDefault();
    ACTIONS[act](btn, e);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if ($("#modal")?.classList.contains("show")) closeModal();
    else if ($("#drawer")?.classList.contains("show")) closeDrawer();
  }
});

(async () => {
  await ensureAuthUI();
  await reload("compras", "produtos", "clientes", "fornecedores");
})();
})();
