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
  const blob = new Blob(["﻿" + out], { type: "text/csv;charset=utf-8" });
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
// Venda "valendo" = já confirmada (pendente ainda não é dinheiro garantido; cancelado não conta)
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

/* ------------------------------------------------------------------ FUMAÇA (canvas)
   Partículas de fumaça renderizadas em meia resolução (leve até no celular),
   subindo com deriva senoidal, crescendo, girando e reagindo ao mouse. */
const Smoke = (() => {
  const cv = document.getElementById("smoke");
  const ctx = cv.getContext("2d");
  const SCALE = 0.5;
  let W = 0, H = 0, parts = [], sprites = [], raf = 0, level = lsGet("fx", "alto"), t = 0;
  const mouse = { x: -9999, y: -9999 };

  function sprite(rgb, blobs = 16) {
    const s = 256, c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    for (let i = 0; i < blobs; i++) {
      const x = s / 2 + (Math.random() - 0.5) * s * 0.42;
      const y = s / 2 + (Math.random() - 0.5) * s * 0.42;
      const r = s * (0.14 + Math.random() * 0.24);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${rgb},0.13)`);
      gr.addColorStop(0.45, `rgba(${rgb},0.05)`);
      gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr;
      g.fillRect(0, 0, s, s);
    }
    return c;
  }
  function resize() {
    W = Math.ceil(innerWidth * SCALE); H = Math.ceil(innerHeight * SCALE);
    cv.width = W; cv.height = H;
  }
  function spawn(pre = false) {
    const fromLeft = Math.random() < 0.35;
    const size = (150 + Math.random() * 340) * SCALE * (innerWidth < 700 ? 0.8 : 1);
    const life = 900 + Math.random() * 900;
    return {
      x: fromLeft ? Math.random() * W * 0.45 : Math.random() * W,
      y: pre ? Math.random() * H : H + size * 0.35,
      vx: (Math.random() - 0.35) * 0.18,
      vy: -(0.12 + Math.random() * 0.32),
      r: size, gr: 0.06 + Math.random() * 0.1,
      rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.0024,
      age: pre ? Math.random() * life * 0.8 : 0, life,
      a: 0.55 + Math.random() * 0.45,
      seed: Math.random() * 1000,
      sp: sprites[(Math.random() * sprites.length) | 0]
    };
  }
  function count() { return level === "alto" ? (innerWidth < 700 ? 26 : 46) : level === "leve" ? 16 : 0; }
  function frame() {
    raf = requestAnimationFrame(frame);
    t++;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "screen";
    const target = count();
    while (parts.length < target) parts.push(spawn());
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age++;
      const k = p.age / p.life;
      if (k >= 1 || p.y < -p.r) { if (parts.length > target) parts.splice(i, 1); else parts[i] = spawn(); continue; }
      p.x += p.vx + Math.sin((p.age + p.seed) * 0.006) * 0.22;
      p.y += p.vy;
      p.r += p.gr;
      p.rot += p.vr;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy, rr = p.r * 0.55;
      if (d2 < rr * rr) { const d = Math.sqrt(d2) || 1, f = (1 - d / rr) * 0.9; p.x += (dx / d) * f; p.y += (dy / d) * f; }
      const alpha = Math.sin(Math.PI * k) * p.a;
      ctx.globalAlpha = alpha;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(p.sp, -p.r / 2, -p.r / 2, p.r, p.r);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function start() {
    if (raf || level === "off") return;
    if (!sprites.length) sprites = [sprite("236,229,216"), sprite("246,238,222"), sprite("255,206,130", 12), sprite("214,208,200"), sprite("255,180,90", 10)];
    resize();
    parts = Array.from({ length: count() }, () => spawn(true));
    frame();
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  function setLevel(l) {
    level = l; lsSet("fx", l);
    document.body.classList.toggle("fx-off", l === "off");
    if (l === "off") stop(); else { stop(); start(); }
  }
  addEventListener("resize", debounce(resize, 150));
  addEventListener("pointermove", (e) => { mouse.x = e.clientX * SCALE; mouse.y = e.clientY * SCALE; }, { passive: true });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches && level === "alto") level = "leve";
  document.body.classList.toggle("fx-off", level === "off");
  return { start, stop, setLevel, get level() { return level; } };
})();

/* ------------------------------------------------------------------ GOTEIRA DE MEL (SVG) */
function dripSVG() {
  const id = "dg" + uid();
  const drips = [[18, 7, 18], [46, 5, 9], [70, 8, 30], [104, 6, 13], [132, 7, 22], [166, 5, 8], [190, 8, 34], [222, 6, 14], [250, 7, 24], [280, 5, 10]];
  const d = drips.map(([x, w, L]) => `M${x - w},12 C${x - w},${12 + L * 0.6} ${x - w * 0.55},${14 + L} ${x},${14 + L} C${x + w * 0.55},${14 + L} ${x + w},${12 + L * 0.6} ${x + w},12 Z`).join(" ");
  return `<svg viewBox="0 0 300 54" preserveAspectRatio="none" width="100%" height="100%">
    <defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffd447"/><stop offset=".5" stop-color="#ffb300"/><stop offset="1" stop-color="#e07800"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="300" height="13" fill="url(#${id})"/>
    <path d="${d}" fill="url(#${id})"/>
    <rect x="0" y="2" width="300" height="2.5" fill="rgba(255,255,255,.35)"/>
    ${drips.filter((_, i) => i % 2 === 0).map(([x, w, L]) => `<ellipse cx="${x - w * 0.35}" cy="${12 + L * 0.7}" rx="1.3" ry="${Math.max(2, L * 0.18)}" fill="rgba(255,255,255,.45)"/>`).join("")}
    <circle cx="190" cy="50" r="3.2" fill="url(#${id})"><animate attributeName="cy" values="44;54;54" dur="4.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="4.5s" repeatCount="indefinite"/></circle>
    <circle cx="70" cy="44" r="2.6" fill="url(#${id})"><animate attributeName="cy" values="40;54;54" dur="6s" begin="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="6s" begin="2s" repeatCount="indefinite"/></circle>
  </svg>`;
}
$$("[data-drip]").forEach((el) => (el.innerHTML = dripSVG()));

/* ------------------------------------------------------------------ TOAST */
function toast(title, msg = "", type = "info", ms = 4200) {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  const ic = type === "ok" ? "check" : type === "err" ? "alert" : type === "order" ? "bell" : "info";
  el.innerHTML = `<div class="t-ic">${icon(ic)}</div><div><b>${esc(title)}</b>${msg ? `<p>${esc(msg)}</p>` : ""}</div>`;
  $("#toasts").appendChild(el);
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

/* ------------------------------------------------------------------ MODAL / DRAWER */
const overlay = $("#overlay");
let modalStack = null;
function openModal({ title, body, foot = "", size = "", onOpen }) {
  const m = $("#modal");
  m.className = "modal " + size;
  m.innerHTML = `<div class="modal-head"><h3>${title}</h3><button class="icon-btn" data-act="closeModal" aria-label="Fechar">${icon("x")}</button></div>
    <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ""}`;
  requestAnimationFrame(() => { m.classList.add("show"); overlay.classList.add("show"); });
  modalStack = "modal";
  onOpen && onOpen(m);
  setTimeout(() => { const f = m.querySelector("[autofocus], .modal-body input:not([type=hidden]):not([type=file]), .modal-body select"); f && innerWidth > 860 && f.focus(); }, 80);
  return m;
}
function closeModal() {
  $("#modal").classList.remove("show");
  if (!$("#drawer").classList.contains("show")) overlay.classList.remove("show");
  modalStack = $("#drawer").classList.contains("show") ? "drawer" : null;
}
function openDrawer(html) {
  const d = $("#drawer");
  d.innerHTML = html;
  requestAnimationFrame(() => { d.classList.add("show"); overlay.classList.add("show"); });
  modalStack = "drawer";
}
function closeDrawer() { $("#drawer").classList.remove("show"); if (!$("#modal").classList.contains("show")) overlay.classList.remove("show"); }
overlay.addEventListener("click", () => { if ($("#modal").classList.contains("show")) closeModal(); else closeDrawer(); });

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

/* ------------------------------------------------------------------ EFEITOS */
function countUp(root = document) {
  $$("[data-count]", root).forEach((el) => {
    const to = n(el.dataset.count), fmt = el.dataset.fmt || "brl";
    const f = fmt === "brl" ? brl : fmt === "int" ? int : fmt === "pct" ? (v) => pct(v, 1) : (v) => v;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = f(to); return; }
    const t0 = performance.now(), dur = 1100;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(2, -10 * k);
      el.textContent = f(to * (k >= 1 ? 1 : e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest(".btn-primary, .pay-btn, .pcard");
  if (!b) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
  const sp = document.createElement("span");
  sp.className = "ripple";
  sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  if (getComputedStyle(b).position === "static") b.style.position = "relative";
  b.style.overflow = "hidden";
  b.appendChild(sp);
  setTimeout(() => sp.remove(), 650);
});

let audioCtx;
function chime() {
  if (!lsGet("sound", true)) return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    [[880, 0], [1318.5, 0.14], [1760, 0.28]].forEach(([f, dt]) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0, now + dt);
      g.gain.linearRampToValueAtTime(0.18, now + dt + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.7);
      o.connect(g).connect(audioCtx.destination);
      o.start(now + dt); o.stop(now + dt + 0.75);
    });
  } catch {}
}

/* ------------------------------------------------------------------ GRÁFICOS (SVG puro) */
function smoothPath(pts) {
  if (pts.length < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const t = 0.18;
    const c1x = p1[0] + (p2[0] - p0[0]) * t, c1y = p1[1] + (p2[1] - p0[1]) * t;
    const c2x = p2[0] - (p3[0] - p1[0]) * t, c2y = p2[1] - (p3[1] - p1[1]) * t;
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}
function niceMax(v) {
  if (v <= 0) return 100;
  const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}
/* data: [{label, v, prev?, tip?}] */
function areaChart(el, data, { height = 250, fmt = brl, prevLabel = "Período anterior" } = {}) {
  if (!el) return;
  if (data.length <= 2) return barChart(el, data, { height, fmt });
  const W = Math.max(300, el.clientWidth || 600), H = height;
  const pl = 56, pr = 14, pt = 14, pb = 28;
  const hasPrev = data.some((d) => d.prev != null);
  const max = niceMax(Math.max(1, ...data.map((d) => Math.max(n(d.v), n(d.prev)))) * 1.08);
  const x = (i) => pl + (data.length <= 1 ? (W - pl - pr) / 2 : (i * (W - pl - pr)) / (data.length - 1));
  const y = (v) => pt + (H - pt - pb) * (1 - n(v) / max);
  const pts = data.map((d, i) => [x(i), y(d.v)]);
  const prevPts = hasPrev ? data.map((d, i) => [x(i), y(d.prev)]) : [];
  const id = uid();
  const grid = [0, 0.25, 0.5, 0.75, 1].map((k) => { const yy = pt + (H - pt - pb) * k; return `<line class="grid-line" x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}"/><text class="axis-t" x="${pl - 8}" y="${yy + 3.5}" text-anchor="end">${brlShort(max * (1 - k))}</text>`; }).join("");
  const every = Math.ceil(data.length / Math.max(2, Math.floor((W - pl) / 64)));
  const xl = data.map((d, i) => (i % every === 0 || i === data.length - 1) ? `<text class="axis-t" x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(d.label)}</text>` : "").join("");
  const line = smoothPath(pts);
  const area = line + ` L${pts[pts.length - 1][0]},${H - pb} L${pts[0][0]},${H - pb} Z`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}">
    <defs>
      <linearGradient id="a${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb300" stop-opacity=".42"/><stop offset=".6" stop-color="#ff8a00" stop-opacity=".1"/><stop offset="1" stop-color="#ff8a00" stop-opacity="0"/></linearGradient>
      <linearGradient id="l${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a00"/><stop offset=".5" stop-color="#ffb300"/><stop offset="1" stop-color="#ffe27a"/></linearGradient>
    </defs>
    ${grid}${xl}
    ${hasPrev ? `<path class="line prev" d="${smoothPath(prevPts)}"/>` : ""}
    <path class="area" d="${area}" fill="url(#a${id})"/>
    <path class="line" d="${line}" stroke="url(#l${id})"/>
    <line class="hover-line" x1="0" x2="0" y1="${pt}" y2="${H - pb}" style="opacity:0"/>
    <circle class="hover-dot" r="5.5" cx="-20" cy="-20"/>
    <rect x="${pl}" y="0" width="${W - pl - pr}" height="${H}" fill="transparent" class="hit"/>
  </svg><div class="tip"></div>`;
  const path = el.querySelector("path.line:not(.prev)");
  try { const L = path.getTotalLength(); path.style.setProperty("--len", L); path.style.strokeDasharray = L; } catch {}
  const svg = el.querySelector("svg"), tip = el.querySelector(".tip"), dot = el.querySelector(".hover-dot"), hl = el.querySelector(".hover-line");
  const move = (ev) => {
    const r = svg.getBoundingClientRect(), sx = ((ev.clientX - r.left) / r.width) * W;
    let best = 0, bd = 1e9;
    pts.forEach((p, i) => { const dd = Math.abs(p[0] - sx); if (dd < bd) { bd = dd; best = i; } });
    const p = pts[best], d = data[best];
    dot.setAttribute("cx", p[0]); dot.setAttribute("cy", p[1]);
    hl.setAttribute("x1", p[0]); hl.setAttribute("x2", p[0]); hl.style.opacity = 1;
    tip.innerHTML = `<b>${fmt(d.v)}</b>${esc(d.tip || d.label)}${hasPrev && d.prev != null ? `<br><span class="dim">${esc(prevLabel)}: ${fmt(d.prev)}</span>` : ""}`;
    tip.style.left = (p[0] / W) * 100 + "%"; tip.style.top = (p[1] / H) * r.height + "px";
    tip.classList.add("show");
  };
  svg.addEventListener("pointermove", move);
  svg.addEventListener("pointerleave", () => { tip.classList.remove("show"); hl.style.opacity = 0; dot.setAttribute("cx", -20); });
}
function barChart(el, data, { height = 250, fmt = brl } = {}) {
  const max = niceMax(Math.max(1, ...data.map((d) => Math.max(n(d.v), n(d.prev)))) * 1.1);
  el.innerHTML = `<div style="height:${height}px;display:flex;align-items:flex-end;justify-content:center;gap:40px;padding:10px 0 4px">${data.map((d) => `
    <div style="display:flex;flex-direction:column;align-items:center;gap:8px;height:100%;justify-content:flex-end">
      <b class="honey-t" style="font-family:var(--font-display);font-size:1.2rem">${fmt(d.v)}</b>
      <div style="display:flex;align-items:flex-end;gap:10px;height:70%">
        ${d.prev != null ? `<div title="${esc(fmt(d.prev))}" style="width:34px;height:${Math.max(2, (n(d.prev) / max) * 100)}%;border-radius:10px 10px 4px 4px;background:rgba(255,255,255,.12);border:1px dashed rgba(255,255,255,.25)"></div>` : ""}
        <div style="width:64px;height:${Math.max(2, (n(d.v) / max) * 100)}%;border-radius:12px 12px 4px 4px;background:linear-gradient(180deg,#ffe27a,#ffb300 45%,#ff8a00);box-shadow:0 0 30px -4px rgba(255,170,0,.7);animation:fadeIn .8s ease both"></div>
      </div>
      <span class="dim" style="font-size:.8rem">${esc(d.tip || d.label)}${d.prev != null ? ` • anterior ${fmt(d.prev)}` : ""}</span>
    </div>`).join("")}</div>`;
}
function sparkline(values, color = "#ffb300") {
  const W = 84, H = 30;
  if (values.length < 2 || values.every((v) => !v)) return `<svg class="spark" viewBox="0 0 ${W} ${H}"><line x1="0" x2="${W}" y1="${H - 3}" y2="${H - 3}" stroke="rgba(255,255,255,.1)" stroke-dasharray="3 3"/></svg>`;
  const max = Math.max(...values, 1);
  const pts = values.map((v, i) => [(i * W) / Math.max(1, values.length - 1), H - 3 - ((H - 6) * v) / max]);
  const d = smoothPath(pts), id = uid();
  return `<svg class="spark" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="s${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W},${H} L0,${H} Z" fill="url(#s${id})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
}
function donut(data, { center = "", sub = "", fmt = brl } = {}) {
  const total = sum(data, (d) => d.v);
  const R = 58, C = 2 * Math.PI * R;
  let off = 0;
  const segs = total > 0 ? data.filter((d) => d.v > 0).map((d, i) => {
    const len = (d.v / total) * C, col = d.color || CHART_COLORS[i % CHART_COLORS.length];
    const s = `<circle class="seg" cx="75" cy="75" r="${R}" fill="none" stroke="${col}" stroke-width="16" stroke-dasharray="${Math.max(0, len - 2)} ${C}" stroke-dashoffset="${-off}" style="filter:drop-shadow(0 0 5px ${col}88)"/>`;
    off += len; return s;
  }).join("") : "";
  return `<div class="donut-wrap"><svg class="donut" viewBox="0 0 150 150"><g transform="rotate(-90 75 75)"><circle cx="75" cy="75" r="${R}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="16"/>${segs}</g>
    <text x="75" y="${sub ? 74 : 80}" text-anchor="middle" fill="#fff0b0" font-family="Lilita One, sans-serif" font-size="${String(center).length > 8 ? 15 : 20}">${esc(center)}</text>
    ${sub ? `<text x="75" y="94" text-anchor="middle" fill="#7a705f" font-size="10" letter-spacing="1">${esc(sub)}</text>` : ""}</svg>
    <div class="donut-legend">${data.length ? data.map((d, i) => `<div><i style="background:${d.color || CHART_COLORS[i % CHART_COLORS.length]}"></i><span>${esc(d.label)}</span><b>${fmt(d.v)}</b><small class="dim">&nbsp;${total ? pct((d.v / total) * 100) : "0%"}</small></div>`).join("") : '<span class="dim">Sem dados no período</span>'}</div></div>`;
}
function ring(p) {
  const R = 72, C = 2 * Math.PI * R, k = Math.max(0, Math.min(1, p / 100)), id = uid();
  return `<div class="ring"><svg viewBox="0 0 170 170"><defs><linearGradient id="r${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff8a00"/></linearGradient></defs>
    <circle cx="85" cy="85" r="${R}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="13"/>
    <circle class="ring-fg" cx="85" cy="85" r="${R}" fill="none" stroke="url(#r${id})" stroke-width="13" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-to="${C * (1 - k)}"/></svg>
    <div class="ring-center"><div><b>${pct(p)}</b><span>da meta</span></div></div></div>`;
}
function animateRings(root = document) { requestAnimationFrame(() => setTimeout(() => $$(".ring-fg", root).forEach((c) => c.setAttribute("stroke-dashoffset", c.dataset.to)), 60)); }
function hbars(items, { fmt = brl, max } = {}) {
  if (!items.length) return `<div class="empty">${icon("inbox")}Sem dados no período</div>`;
  const m = max || Math.max(...items.map((i) => n(i.v)), 1);
  return `<div class="list">${items.map((it, i) => `<div class="li"><div class="rank ${i === 0 ? "r1" : ""}">${i + 1}</div><div class="li-main"><b>${esc(it.label)}</b><span>${esc(it.sub || "")}</span><div class="bar-row"><i style="width:0" data-w="${(n(it.v) / m) * 100}%"></i></div></div><div class="li-end"><b>${fmt(it.v)}</b>${it.end ? `<div class="dim" style="font-size:.76rem">${esc(it.end)}</div>` : ""}</div></div>`).join("")}</div>`;
}
function animateBars(root = document) { requestAnimationFrame(() => setTimeout(() => $$(".bar-row i[data-w]", root).forEach((b) => (b.style.width = b.dataset.w)), 50)); }
const kpi = ({ label, value, fmt = "brl", ic = "flame", foot = "", delta = null, spark = "", color }) => `
  <div class="card kpi hover" ${color ? `style="--kc:${color}"` : ""}>
    <div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-ic">${icon(ic)}</span></div>
    <div class="kpi-value" data-count="${n(value)}" data-fmt="${fmt}">${fmt === "brl" ? brl(0) : "0"}</div>
    <div class="kpi-foot"><span>${delta != null ? deltaPill(delta) : ""} ${foot}</span>${spark}</div>
  </div>`;
function deltaPill(d) {
  if (d === Infinity) return `<span class="delta up">${icon("up", 'width="12" height="12"')} novo</span>`;
  if (!Number.isFinite(d)) return "";
  const c = d > 0.5 ? "up" : d < -0.5 ? "down" : "flat";
  return `<span class="delta ${c}">${c === "up" ? "▲" : c === "down" ? "▼" : "•"} ${pct(Math.abs(d))}</span>`;
}
const change = (a, b) => (b > 0 ? ((a - b) / b) * 100 : a > 0 ? Infinity : 0);
const emptyState = (txt, ic = "inbox") => `<div class="empty">${icon(ic)}<div>${txt}</div></div>`;

/* ------------------------------------------------------------------ DADOS */
const TABLES = {
  produtos:           (q) => q.order("nome", { ascending: true }),
  compras:            (q) => q.order("criado_em", { ascending: false }).limit(5000),
  clientes:           (q) => q.order("criado_em", { ascending: false }),
  fornecedores:       (q) => q.order("nome", { ascending: true }),
  lancamentos:        (q) => q.order("data", { ascending: false }).limit(3000),
  caixa_sessoes:      (q) => q.order("aberto_em", { ascending: false }).limit(90),
  caixa_movimentos:   (q) => q.order("criado_em", { ascending: false }).limit(3000),
  estoque_movimentos: (q) => q.order("criado_em", { ascending: false }).limit(500),
  configuracoes:      (q) => q,
  painel_admins:      (q) => q.order("criado_em", { ascending: true })
};
const STATE_KEY = { caixa_sessoes: "sessoes", caixa_movimentos: "caixaMovs", estoque_movimentos: "estMovs", painel_admins: "admins" };

async function loadTable(t) {
  const { data, error } = await TABLES[t](sb.from(t).select("*"));
  if (error) { S.schema[t] = error.code || error.message || "erro"; return false; }
  S.schema[t] = "ok";
  if (t === "configuracoes") {
    data.forEach((r) => (S.cfg[r.chave] = r.valor));
  } else {
    S[STATE_KEY[t] || t] = data.map((r) => normalize(t, r));
  }
  return true;
}
function normalize(t, r) {
  if (t === "compras") {
    r.total = n(r.valor_total);
    r.itens = Array.isArray(r.itens) ? r.itens : [];
    r.dt = new Date(r.criado_em || Date.now());
    r.origem = r.origem || "site";
    r.status = r.status || "pendente";
    r.qtd = n(r.qtd_itens || r.qtd_items || sum(r.itens, (i) => i.qtd) || 1);
    r.custo = n(r.custo_total) || sum(r.itens, (i) => n(i.custo) * n(i.qtd));
  }
  if (t === "produtos") {
    r.preco = n(r.preco); r.custo = n(r.custo); r.estoque = n(r.estoque); r.minimo = r.minimo == null ? 3 : n(r.minimo);
  }
  return r;
}
async function loadAll(silent = false) {
  if (!silent) loader(true, "Puxando dados do Supabase…");
  await Promise.all(Object.keys(TABLES).map(loadTable));
  S.lastLoad = new Date();
  if (!silent) loader(false);
  refreshChrome();
  renderView();
}
const reload = async (...tables) => { await Promise.all(tables.map(loadTable)); refreshChrome(); renderView(); };
function loader(on, msg) { $("#loader").classList.toggle("show", on); if (msg) $("#loaderMsg").textContent = msg; }

const compraCliente = (c) => c.cliente_nome || cliById(c.cliente_id)?.nome || (c.origem === "balcao" ? "Balcão" : "Cliente do site");
const compraZap = (c) => c.cliente_whatsapp || cliById(c.cliente_id)?.whatsapp || "";
function taxaDe(c) {
  const f = norm(c.forma_pagamento);
  const t = f.includes("credito") || f === "cartao" ? n(S.cfg.taxa_credito) : f.includes("debito") ? n(S.cfg.taxa_debito) : f.includes("pix") ? n(S.cfg.taxa_pix) : 0;
  return (c.total * t) / 100;
}
function inRange(d, from, to) { const x = new Date(d).getTime(); return x >= from.getTime() && x < to.getTime(); }
function salesBetween(from, to) { return S.compras.filter((c) => isValid(c) && inRange(c.dt, from, to)); }
function statsOf(list) {
  const receita = sum(list, (c) => c.total);
  const custo = sum(list, (c) => c.custo);
  const taxas = sum(list, taxaDe);
  const semCusto = list.filter((c) => !c.custo).length;
  const itens = sum(list, (c) => c.qtd);
  return { receita, custo, taxas, n: list.length, itens, ticket: list.length ? receita / list.length : 0, lucroBruto: receita - custo, semCusto };
}
function despesasBetween(from, to) {
  return S.lancamentos.filter((l) => l.tipo === "saida" && l.pago && inRange(parseDateOnly(l.data), from, to));
}
function entradasBetween(from, to) {
  return S.lancamentos.filter((l) => l.tipo === "entrada" && l.pago && inRange(parseDateOnly(l.data), from, to));
}
function periodRange(key) {
  const now = new Date(), today = startOfDay(now), tomorrow = addDays(today, 1);
  if (key === "hoje") return { from: today, to: tomorrow, pFrom: addDays(today, -1), pTo: today, label: "hoje", prevLabel: "ontem", hourly: true };
  if (key === "7d") return { from: addDays(today, -6), to: tomorrow, pFrom: addDays(today, -13), pTo: addDays(today, -6), label: "últimos 7 dias", prevLabel: "7 dias anteriores" };
  if (key === "30d") return { from: addDays(today, -29), to: tomorrow, pFrom: addDays(today, -59), pTo: addDays(today, -29), label: "últimos 30 dias", prevLabel: "30 dias anteriores" };
  if (key === "ano") {
    const f = new Date(now.getFullYear(), 0, 1);
    return { from: f, to: tomorrow, pFrom: new Date(now.getFullYear() - 1, 0, 1), pTo: addDays(new Date(now.getFullYear() - 1, now.getMonth(), now.getDate()), 1), label: "no ano", prevLabel: "mesmo período do ano passado", monthly: true };
  }
  if (key === "mesant") {
    const f = new Date(now.getFullYear(), now.getMonth() - 1, 1), t = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: f, to: t, pFrom: new Date(now.getFullYear(), now.getMonth() - 2, 1), pTo: f, label: "no mês passado", prevLabel: "mês retrasado" };
  }
  const f = new Date(now.getFullYear(), now.getMonth(), 1);
  const pf = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const pDay = Math.min(now.getDate(), new Date(now.getFullYear(), now.getMonth(), 0).getDate());
  return { from: f, to: tomorrow, pFrom: pf, pTo: addDays(new Date(pf.getFullYear(), pf.getMonth(), pDay), 1), label: "neste mês", prevLabel: "mesmo período do mês passado" };
}
/* Série para gráfico: por hora (hoje), por mês (ano) ou por dia */
function series(r) {
  const out = [];
  if (r.hourly) {
    for (let h = 0; h < 24; h++) {
      const a = new Date(r.from.getTime() + h * 36e5), b = new Date(a.getTime() + 36e5);
      const pa = new Date(r.pFrom.getTime() + h * 36e5), pb = new Date(pa.getTime() + 36e5);
      out.push({ label: `${h}h`, tip: `${h}h–${h + 1}h`, v: sum(salesBetween(a, b), (c) => c.total), prev: sum(salesBetween(pa, pb), (c) => c.total) });
    }
    return out;
  }
  if (r.monthly) {
    const y = r.from.getFullYear();
    for (let m = 0; m <= new Date().getMonth(); m++) {
      const a = new Date(y, m, 1), b = new Date(y, m + 1, 1);
      out.push({ label: a.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""), tip: a.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }), v: sum(salesBetween(a, b), (c) => c.total), prev: sum(salesBetween(new Date(y - 1, m, 1), new Date(y - 1, m + 1, 1)), (c) => c.total) });
    }
    return out;
  }
  const days = Math.round((r.to - r.from) / DAY);
  for (let i = 0; i < days; i++) {
    const a = addDays(r.from, i), b = addDays(r.from, i + 1);
    const pa = addDays(r.pFrom, i), pb = addDays(r.pFrom, i + 1);
    out.push({ label: a.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), tip: a.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "short" }), v: sum(salesBetween(a, b), (c) => c.total), prev: pa < r.from ? sum(salesBetween(pa, pb), (c) => c.total) : null });
  }
  return out;
}
/* Ranking de produtos a partir dos itens dos pedidos */
function productRanking(list) {
  const m = {};
  list.forEach((c) => c.itens.forEach((it) => {
    const k = String(it.id || it.nome);
    const r = (m[k] ||= { id: it.id, nome: it.nome || prodById(it.id)?.nome || "Produto", categoria: it.categoria || prodById(it.id)?.categoria || "—", qtd: 0, receita: 0, custo: 0 });
    r.qtd += n(it.qtd); r.receita += n(it.subtotal ?? n(it.preco) * n(it.qtd)); r.custo += n(it.custo) * n(it.qtd);
  }));
  return Object.values(m).sort((a, b) => b.receita - a.receita);
}
function soldUnits(prodId, days = 30) {
  const from = addDays(new Date(), -days);
  return sum(S.compras.filter((c) => c.status !== "cancelado" && c.dt >= from), (c) => sum(c.itens.filter((i) => String(i.id) === String(prodId)), (i) => i.qtd));
}
function clienteStats(cli) {
  const zap = digits(cli.whatsapp);
  const list = S.compras.filter((c) => c.status !== "cancelado" && (String(c.cliente_id) === String(cli.id) || (zap && digits(c.cliente_whatsapp) === zap)));
  const valid = list.filter(isValid);
  const last = list.reduce((m, c) => (!m || c.dt > m ? c.dt : m), null);
  return { pedidos: list.length, gasto: sum(valid, (c) => c.total), last, list, ticket: valid.length ? sum(valid, (c) => c.total) / valid.length : 0 };
}

/* ------------------------------------------------------------------ AUTENTICAÇÃO */
async function boot() {
  Smoke.start();
  const { data: { session } } = await sb.auth.getSession();
  if (session) await enterApp(session.user);
  else showLogin();
  sb.auth.onAuthStateChange(async (ev, sess) => {
    if (ev === "PASSWORD_RECOVERY") {
      const p = await promptBox("Criar nova senha", "Nova senha (mín. 8 caracteres)", { type: "password", ok: "Salvar senha" });
      if (p && p.length >= 8) {
        const { error } = await sb.auth.updateUser({ password: p });
        error ? toast("Erro", errMsg(error), "err") : toast("Senha alterada", "Use a nova senha no próximo login.", "ok");
      }
    }
    if (ev === "SIGNED_OUT") showLogin();
  });
}
function showLogin() {
  $("#app").classList.remove("ready");
  $("#login").classList.remove("hidden");
  setTimeout(() => innerWidth > 860 && $("#loginUser").focus(), 300);
}
$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#loginBtn"), err = $("#loginErr");
  err.textContent = ""; btn.disabled = true; btn.textContent = "Entrando…";
  const u = $("#loginUser").value.trim();
  if (!cleanUser(u) && !u.includes("@")) { btn.disabled = false; btn.textContent = "Entrar no painel"; err.textContent = "Digite seu usuário."; return; }
  const { data, error } = await sb.auth.signInWithPassword({ email: userToEmail(u), password: $("#loginPass").value });
  btn.disabled = false; btn.textContent = "Entrar no painel";
  if (error) { err.textContent = /Invalid login/i.test(error.message) ? "Usuário ou senha incorretos." : errMsg(error); return; }
  await enterApp(data.user);
});
async function enterApp(user) {
  S.user = user;
  const { data: adm, error: admErr } = await sb.rpc("is_admin");
  S.isAdmin = admErr ? null : !!adm;
  if (S.isAdmin === false) {
    await sb.auth.signOut();
    $("#loginErr").innerHTML = `O usuário <b>${esc(emailToUser(user.email))}</b> ainda não está autorizado.<br><small>No Supabase → SQL Editor rode:<br><code>insert into painel_admins(email) values ('${esc(user.email.toLowerCase())}');</code></small>`;
    showLogin();
    return;
  }
  $("#login").classList.add("hidden");
  $("#app").classList.add("ready");
  $("#userName").textContent = emailToUser(user.email);
  $("#userAvatar").textContent = initials(emailToUser(user.email));
  buildNav();
  const first = location.hash.slice(1) || "dashboard";
  if (first !== "dashboard") { history.replaceState({ view: "dashboard" }, "", "#dashboard"); go(first, true); }
  else go("dashboard", true, "replace");
  await loadAll();
  startRealtime();
}
async function logout() {
  if (!(await confirmBox("Sair do painel?", "Você vai precisar do e-mail e senha para entrar de novo."))) return;
  await sb.removeAllChannels();
  await sb.auth.signOut();
}

/* ------------------------------------------------------------------ TEMPO REAL */
let realtimeChannel, pollTimer;
function startRealtime() {
  if (realtimeChannel) sb.removeChannel(realtimeChannel);
  realtimeChannel = sb.channel("papato-live")
    .on("postgres_changes", { event: "*", schema: "public", table: "compras" }, async (pl) => {
      await loadTable("compras");
      if (pl.eventType === "INSERT" && (pl.new?.origem || "site") !== "balcao") {
        const c = normalize("compras", { ...pl.new });
        chime();
        toast("🍯 Novo pedido no site!", `${compraCliente(c)} • ${brl(c.total)} • ${c.qtd} item(ns)`, "order", 9000);
        if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
          try { new Notification("Novo pedido — Papato", { body: `${compraCliente(c)} • ${brl(c.total)}`, icon: "assets/icon-192.png" }); } catch {}
        }
      }
      refreshChrome(); renderView(true);
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "produtos" }, debounce(async () => { await loadTable("produtos"); renderView(true); }, 600))
    .subscribe((st) => setLive(st === "SUBSCRIBED"));
  clearInterval(pollTimer);
  pollTimer = setInterval(() => { if (!document.hidden) loadAll(true); }, S.live ? 180000 : 60000);
}
function setLive(on) {
  S.live = on;
  const el = $("#liveStatus");
  el.classList.toggle("on", on); el.classList.toggle("off", !on);
  const l = el.querySelector(".lbl"); if (l) l.textContent = on ? "Ao vivo" : "Auto 1 min";
  el.title = on ? "Tempo real ativo: pedidos do site chegam na hora" : "Tempo real indisponível — atualizando a cada 1 min";
}
setInterval(() => { const c = $("#clock"); if (c) c.textContent = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); }, 1000);

/* ------------------------------------------------------------------ NAVEGAÇÃO */
const VIEWS = [
  { k: "dashboard", t: "Dashboard", s: "Visão geral do reino", g: "Visão" },
  { k: "pdv", t: "Frente de Caixa", s: "Venda rápida no balcão", g: "Operação" },
  { k: "pedidos", t: "Pedidos", s: "Site + balcão em um lugar só", g: "Operação" },
  { k: "caixa", t: "Caixa", s: "Abertura, sangria, suprimento e fechamento", g: "Operação" },
  { k: "produtos", t: "Produtos & Preços", s: "Catálogo sincronizado com o site", g: "Catálogo" },
  { k: "estoque", t: "Estoque", s: "Entradas, perdas, ajustes e reposição", g: "Catálogo" },
  { k: "financeiro", t: "Financeiro", s: "Despesas, contas a pagar e DRE", g: "Gestão" },
  { k: "clientes", t: "Clientes", s: "CRM — quem compra, quanto e quando", g: "Gestão" },
  { k: "fornecedores", t: "Fornecedores", s: "Parceiros de reposição", g: "Gestão" },
  { k: "relatorios", t: "Relatórios", s: "Análises por período, produto e pagamento", g: "Gestão" },
  { k: "config", t: "Configurações", s: "Loja, taxas, acesso e diagnóstico", g: "Sistema" }
];
function buildNav() {
  let g = "";
  $("#nav").innerHTML = VIEWS.map((v) => {
    const head = v.g !== g ? `<div class="nav-group">${esc((g = v.g))}</div>` : "";
    return `${head}<button class="nav-item" data-act="go" data-view="${v.k}">${icon(v.k)}<span>${esc(v.t)}</span>${v.k === "pedidos" ? '<span class="nav-badge" id="badgePed" style="display:none"></span>' : ""}${v.k === "estoque" ? '<span class="nav-badge" id="badgeEst" style="display:none;background:#b86b00"></span>' : ""}</button>`;
  }).join("");
}
/* Navegação com histórico: cada tela vira um passo, então o botão Voltar
   (e o gesto/botão de voltar do celular) leva para a tela anterior. */
let navDepth = 0;
function go(view, silent = false, mode = "push") {
  if (!VIEWS.find((v) => v.k === view)) view = "dashboard";
  const prev = S.view;
  S.view = view;
  if (mode === "replace") history.replaceState({ view }, "", "#" + view);
  else if (mode === "push" && (prev !== view || !history.state)) { history.pushState({ view }, "", "#" + view); navDepth++; }
  $("#backBtn").hidden = view === "dashboard";
  $$("#tabbar button").forEach((b) => b.classList.toggle("on", b.dataset.view === view));
  $$(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + view));
  const meta = VIEWS.find((v) => v.k === view);
  $("#pageTitle").innerHTML = esc(meta.t);
  $("#pageSub").textContent = meta.s;
  document.body.classList.remove("sb-open");
  if (!silent) { renderView(); scrollTo({ top: 0, behavior: "smooth" }); }
}
function refreshChrome() {
  const pend = S.compras.filter((c) => c.status === "pendente").length;
  const bp = $("#badgePed"); if (bp) { bp.style.display = pend ? "" : "none"; bp.textContent = pend; }
  const tb = $("#tabBadgePed"); if (tb) { tb.hidden = !pend; tb.textContent = pend > 99 ? "99+" : pend; }
  const low = S.produtos.filter((p) => p.estoque <= p.minimo).length;
  const be = $("#badgeEst"); if (be) { be.style.display = low ? "" : "none"; be.textContent = low; }
  const bell = $("#bellBtn"); bell.querySelector(".dot")?.remove(); if (pend) bell.insertAdjacentHTML("beforeend", '<span class="dot"></span>');
  const missing = ["fornecedores", "lancamentos", "caixa_sessoes", "estoque_movimentos", "configuracoes"].filter((t) => S.schema[t] && S.schema[t] !== "ok");
  $("#globalBanner").innerHTML = missing.length || S.isAdmin === null ? `<div class="banner">${icon("database")}<div><b>Falta instalar a estrutura nova do banco</b><p>Rode o arquivo <b>sql/01_estrutura.sql</b> no Supabase (SQL Editor). Sem ele, Caixa, Financeiro, Fornecedores e histórico de estoque ficam desligados. Tabelas faltando: ${missing.map(esc).join(", ") || "funções"}.</p></div><button class="btn btn-sm" data-act="go" data-view="config">Ver diagnóstico</button></div>` : "";
}
const RENDER = {};
function renderView(soft = false) {
  if (!S.user) return;
  const fn = RENDER[S.view];
  if (!fn) return;
  // evita perder o foco de um campo que a pessoa está digitando
  const ae = document.activeElement;
  if (soft && ae && ae.closest && ae.closest(".view.active") && /INPUT|TEXTAREA|SELECT/.test(ae.tagName)) return;
  fn($("#view-" + S.view));
}

/* =================================================================== DASHBOARD */
RENDER.dashboard = (el) => {
  const r = periodRange(S.dashPeriod);
  const cur = salesBetween(r.from, r.to), prev = salesBetween(r.pFrom, r.pTo);
  const st = statsOf(cur), sp = statsOf(prev);
  const ser = series(r);
  const today = statsOf(salesBetween(startOfDay(new Date()), addDays(new Date(), 1)));
  const pend = S.compras.filter((c) => c.status === "pendente");
  const desp = sum(despesasBetween(r.from, r.to), (l) => l.valor);
  const liquido = st.receita - st.custo - st.taxas - desp;
  const estCusto = sum(S.produtos, (p) => p.custo * Math.max(0, p.estoque));
  const estVenda = sum(S.produtos, (p) => p.preco * Math.max(0, p.estoque));
  const mes = periodRange("mes"), mesSt = statsOf(salesBetween(mes.from, mes.to));
  const meta = n(S.cfg.meta_mensal);
  const now = new Date(), diasMes = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), diaHoje = now.getDate();
  const projecao = diaHoje ? (mesSt.receita / diaHoje) * diasMes : 0;
  const faltaDia = meta > mesSt.receita ? (meta - mesSt.receita) / Math.max(1, diasMes - diaHoje + 1) : 0;
  const h = now.getHours(), hello = h < 5 ? "Boa madrugada" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  const cx = sessaoAberta();
  const sparkVals = ser.map((d) => d.v);
  const rank = productRanking(cur).slice(0, 6);
  const semItens = cur.filter((c) => !c.itens.length);
  const pays = Object.entries(groupBy(cur, (c) => c.forma_pagamento || (c.origem === "site" ? "Site (a definir)" : "Não informado"))).map(([k, v]) => ({ label: k, v: sum(v, (c) => c.total) })).sort((a, b) => b.v - a.v);

  el.innerHTML = `
  <div class="card hero mb">
    <div class="hero-text">
      <div class="hero-hello">${hello}, <span>Papato</span> 🍯</div>
      <div class="hero-line">Hoje: <b>${brl(today.receita)}</b> em <b>${today.n}</b> venda${today.n === 1 ? "" : "s"} • <b>${pend.length}</b> pedido${pend.length === 1 ? "" : "s"} do site aguardando • caixa <b class="${cx ? "pos" : "neg"}">${cx ? "aberto desde " + fTime(cx.aberto_em) : "fechado"}</b></div>
      <div class="hero-actions">
        <button class="btn btn-primary" data-act="go" data-view="pdv">${icon("pdv")} Nova venda</button>
        <button class="btn" data-act="goPending">${icon("pedidos")} Pedidos pendentes</button>
        <button class="btn" data-act="newProduct">${icon("plus")} Produto</button>
      </div>
      <div class="seg mt" id="dashSeg">${[["hoje", "Hoje"], ["7d", "7 dias"], ["mes", "Mês"], ["30d", "30 dias"], ["ano", "Ano"]].map(([k, l]) => `<button data-act="dashPeriod" data-p="${k}" class="${S.dashPeriod === k ? "on" : ""}">${l}</button>`).join("")}</div>
    </div>
    <img class="hero-wizard" src="assets/logo-papato-transparente.webp" alt="">
  </div>

  <div class="grid g-kpi six">
    ${kpi({ label: "Faturamento", value: st.receita, ic: "flame", delta: change(st.receita, sp.receita), foot: r.label, spark: sparkline(sparkVals) })}
    ${kpi({ label: "Lucro bruto", value: st.lucroBruto, ic: "up", delta: change(st.lucroBruto, sp.lucroBruto), foot: st.receita ? "margem " + pct((st.lucroBruto / st.receita) * 100) : "", color: "rgba(61,220,132,.2)" })}
    ${kpi({ label: "Resultado líquido", value: liquido, ic: "financeiro", foot: `− taxas ${brlShort(st.taxas)} − despesas ${brlShort(desp)}`, color: liquido < 0 ? "rgba(255,92,97,.22)" : "rgba(255,180,0,.2)" })}
    ${kpi({ label: "Ticket médio", value: st.ticket, ic: "tag", delta: change(st.ticket, sp.ticket), foot: `${st.n} vendas • ${int(st.itens)} itens` })}
    ${kpi({ label: "Pendentes do site", value: sum(pend, (c) => c.total), ic: "bell", foot: `${pend.length} pedido(s) a confirmar`, color: "rgba(78,168,255,.2)" })}
    ${kpi({ label: "Estoque (a custo)", value: estCusto, ic: "estoque", foot: `vale ${brlShort(estVenda)} na venda` })}
  </div>

  <div class="grid g-21 mt">
    <div class="card">
      <div class="card-head">
        <div class="card-title"><span class="ic">${icon("relatorios")}</span>Vendas ${esc(r.label)}</div>
        <div class="legend"><span><i style="background:linear-gradient(90deg,#ff8a00,#ffe27a)"></i>Atual</span><span><i style="background:rgba(255,255,255,.25)"></i>${esc(r.prevLabel)}</span></div>
      </div>
      <div class="chart" id="dashChart"></div>
    </div>
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("crown")}</span>Meta do mês</div><button class="btn btn-xs btn-ghost" data-act="go" data-view="config">editar</button></div>
      ${meta > 0 ? ring((mesSt.receita / meta) * 100) : `<div class="empty">Defina uma meta em Configurações</div>`}
      <div class="meta-lines">
        <div>Vendido no mês <b>${brl(mesSt.receita)}</b></div>
        <div>Meta <b>${brl(meta)}</b></div>
        <div>Projeção p/ fim do mês <b class="${projecao >= meta ? "pos" : "honey-t"}">${brl(projecao)}</b></div>
        <div>${meta > mesSt.receita ? "Precisa vender por dia" : "Meta batida! 🔥"} <b>${meta > mesSt.receita ? brl(faltaDia) : "+" + brl(mesSt.receita - meta)}</b></div>
      </div>
    </div>
  </div>

  <div class="grid g-3 mt">
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("star")}</span>Mais vendidos</div><span class="card-sub">${esc(r.label)}</span></div>
      ${hbars(rank.map((p) => ({ label: p.nome, sub: `${int(p.qtd)} un • ${catLabel(p.categoria)}`, v: p.receita })))}
      ${semItens.length ? `<p class="hint mt">${semItens.length} venda(s) antigas sem lista de itens (${brl(sum(semItens, (c) => c.total))}) não entram no ranking.</p>` : ""}
    </div>
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("card")}</span>Formas de pagamento</div></div>
      ${donut(pays, { center: brlShort(st.receita), sub: "TOTAL" })}
    </div>
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("alert")}</span>Alertas & insights</div></div>
      <div id="dashAlerts">${dashAlerts()}</div>
    </div>
  </div>

  <div class="grid g-21 mt">
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("pedidos")}</span>Últimos pedidos <small>ao vivo</small></div><button class="btn btn-sm" data-act="go" data-view="pedidos">Ver todos ${icon("arrow")}</button></div>
      <div class="table-wrap"><table class="tbl"><thead><tr><th>Pedido</th><th>Quando</th><th>Cliente</th><th>Origem</th><th class="num">Total</th><th>Status</th></tr></thead><tbody>
      ${S.compras.slice(0, 8).map((c) => `<tr class="click" data-act="openOrder" data-id="${c.id}"><td class="strong">${shortId(c.id)}</td><td class="muted">${relTime(c.dt)}</td><td>${esc(compraCliente(c))}</td><td>${origemPill(c.origem)}</td><td class="num strong">${brl(c.total)}</td><td>${statusPill(c.status)}</td></tr>`).join("") || `<tr><td colspan="6">${emptyState("Nenhum pedido ainda")}</td></tr>`}
      </tbody></table></div>
    </div>
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("estoque")}</span>Movimentação de estoque</div></div>
      <div class="list">${S.estMovs.slice(0, 7).map((m) => `<div class="li"><div class="thumb" style="width:32px;height:32px;font-size:1rem">${m.quantidade > 0 ? "⬆️" : "⬇️"}</div><div class="li-main"><b>${esc(m.produto_nome || m.produto_id)}</b><span>${esc(movLabel(m.tipo))} • ${relTime(m.criado_em)}</span></div><div class="li-end ${m.quantidade > 0 ? "pos" : "neg"}"><b>${m.quantidade > 0 ? "+" : ""}${m.quantidade}</b><div class="dim" style="font-size:.74rem">fica ${m.estoque_apos ?? "—"}</div></div></div>`).join("") || emptyState(S.schema.estoque_movimentos === "ok" ? "Sem movimentações ainda" : "Instale o sql/01 para ver o histórico")}</div>
    </div>
  </div>`;
  areaChart($("#dashChart", el), ser, { prevLabel: r.prevLabel });
  countUp(el); animateRings(el); animateBars(el);
};
const movLabel = (t) => ({ entrada: "Entrada", venda: "Venda balcão", perda: "Perda/avaria", ajuste: "Ajuste de contagem", devolucao: "Devolução", pedido_site: "Pedido do site" }[t] || t);

function dashAlerts() {
  const out = [];
  const add = (type, ic, title, text, act = "") => out.push(`<div class="alert ${type}"><div class="a-ic">${icon(ic)}</div><div style="flex:1"><b>${title}</b><p>${text}</p></div>${act}</div>`);
  const faltSite = siteMissing();
  if (faltSite.length) add("warn", "globe", `${faltSite.length} produto(s) do site fora do painel`, "Estavam fixos no código do site. Importe para controlar tudo por aqui.", `<button class="btn btn-xs" data-act="importSite">importar</button>`);
  const low = S.produtos.filter((p) => p.estoque <= p.minimo);
  const zero = low.filter((p) => p.estoque <= 0);
  if (zero.length) add("bad", "alert", `${zero.length} produto(s) esgotado(s)`, esc(zero.slice(0, 4).map((p) => p.nome).join(", ")) + (zero.length > 4 ? "…" : ""), `<button class="btn btn-xs" data-act="go" data-view="estoque">repor</button>`);
  if (low.length - zero.length > 0) add("warn", "estoque", `${low.length - zero.length} no estoque mínimo`, esc(low.filter((p) => p.estoque > 0).slice(0, 4).map((p) => `${p.nome} (${p.estoque})`).join(", ")));
  const old = S.compras.filter((c) => c.status === "pendente" && Date.now() - c.dt > DAY);
  if (old.length) add("warn", "clock", `${old.length} pedido(s) pendente(s) há +24h`, "Confirme ou cancele para o estoque e o faturamento ficarem certos.", `<button class="btn btn-xs" data-act="goPending">ver</button>`);
  const semCusto = S.produtos.filter((p) => !p.custo);
  if (semCusto.length) add("info", "tag", `${semCusto.length} produto(s) sem custo cadastrado`, "O lucro desses itens aparece como 100% de margem. Cadastre o custo para o lucro ficar real.", `<button class="btn btn-xs" data-act="go" data-view="produtos">ajustar</button>`);
  const in7 = addDays(new Date(), 8);
  const contas = S.lancamentos.filter((l) => l.tipo === "saida" && !l.pago && l.vencimento && parseDateOnly(l.vencimento) < in7);
  if (contas.length) add(contas.some((l) => parseDateOnly(l.vencimento) < startOfDay(new Date())) ? "bad" : "warn", "calendar", `${contas.length} conta(s) vencendo em 7 dias`, `Total ${brl(sum(contas, (l) => l.valor))}`, `<button class="btn btn-xs" data-act="go" data-view="financeiro">pagar</button>`);
  const m = new Date().getMonth();
  const niver = S.clientes.filter((c) => c.aniversario && parseDateOnly(c.aniversario).getMonth() === m);
  if (niver.length) add("good", "gift", `${niver.length} aniversariante(s) no mês`, esc(niver.slice(0, 3).map((c) => c.nome).join(", ")) + " — bom momento pra mandar um mimo.");
  // melhor dia da semana (últimos 90 dias)
  const last90 = salesBetween(addDays(new Date(), -90), addDays(new Date(), 1));
  if (last90.length >= 5) {
    const wd = Array(7).fill(0); last90.forEach((c) => (wd[c.dt.getDay()] += c.total));
    const best = wd.indexOf(Math.max(...wd));
    add("good", "flame", `Seu dia mais forte: ${["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][best]}`, `${pct((wd[best] / sum(wd, (x) => x)) * 100)} do faturamento dos últimos 90 dias.`);
  }
  if (!sessaoAberta() && S.schema.caixa_sessoes === "ok") add("info", "caixa", "Caixa fechado", "Abra o caixa para as vendas em dinheiro entrarem na conferência.", `<button class="btn btn-xs" data-act="go" data-view="caixa">abrir</button>`);
  return out.join("") || `<div class="alert good"><div class="a-ic">${icon("check")}</div><div><b>Tudo em ordem no reino</b><p>Nenhum alerta agora.</p></div></div>`;
}

/* =================================================================== PDV */
RENDER.pdv = (el) => {
  if (!el.dataset.built) {
    el.dataset.built = "1";
    el.innerHTML = `
    <div class="pdv">
      <div class="card">
        <div class="toolbar">
          <div class="input-wrap grow">${icon("search")}<input class="input" id="pdvSearch" placeholder="Buscar produto ou bipar código…  ( / )" autocomplete="off"></div>
        </div>
        <div class="chips mb" id="pdvCats"></div>
        <div class="pdv-grid" id="pdvGrid"></div>
      </div>
      <div class="card cart" id="pdvCart"></div>
    </div>
    <button class="cart-fab" id="cartFab" data-act="scrollCart" hidden></button>`;
    const s = $("#pdvSearch", el);
    s.addEventListener("input", debounce(() => { S.pdv.q = s.value; renderPdvGrid(); }, 120));
    s.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const q = norm(s.value.trim()); if (!q) return;
      const exact = S.produtos.find((p) => norm(p.codigo) === q || norm(p.id) === q);
      const first = exact || pdvFiltered()[0];
      if (first) { addToCart(first.id); s.value = ""; S.pdv.q = ""; renderPdvGrid(); }
    });
  }
  renderPdvGrid(); renderCart();
};
function pdvFiltered() {
  const q = norm(S.pdv.q);
  return S.produtos.filter((p) => (S.pdv.cat === "todas" || p.categoria === S.pdv.cat) && (!q || norm(p.nome + " " + p.codigo + " " + p.categoria).includes(q)))
    .sort((a, b) => (b.estoque > 0) - (a.estoque > 0) || a.nome.localeCompare(b.nome));
}
function renderPdvGrid() {
  const counts = groupBy(S.produtos, (p) => p.categoria);
  $("#pdvCats").innerHTML = [["todas", "Todas", S.produtos.length], ...cats().filter((c) => counts[c]).map((c) => [c, catLabel(c), counts[c].length])].map(([k, l, c]) => `<button class="chip ${S.pdv.cat === k ? "on" : ""}" data-act="pdvCat" data-c="${esc(k)}">${esc(l)}<b>${c}</b></button>`).join("");
  const list = pdvFiltered();
  $("#pdvGrid").innerHTML = list.map((p) => {
    const inCart = S.cart.find((i) => i.id === p.id)?.qtd || 0;
    return `<button class="pcard ${p.estoque <= 0 ? "out" : ""}" data-act="addCart" data-id="${esc(p.id)}" title="${esc(p.nome)}">
      ${inCart ? `<span class="incart">${inCart}</span>` : ""}
      <span class="pstock ${p.estoque <= p.minimo ? "low" : ""}">${p.estoque} un</span>
      <div class="pimg">${p.imagem ? `<img src="${esc(p.imagem)}" alt="" loading="lazy" onerror="this.remove()">` : esc(prodIcon(p))}</div>
      <div class="pname">${esc(p.nome)}</div><div class="pprice">${brl(p.preco)}</div></button>`;
  }).join("") || emptyState("Nenhum produto encontrado", "search");
}
function addToCart(id) {
  const p = prodById(id); if (!p) return;
  const it = S.cart.find((i) => i.id === p.id);
  const qtdAtual = it ? it.qtd : 0;
  if (qtdAtual + 1 > p.estoque) { toast("Sem estoque suficiente", `${p.nome}: ${p.estoque} un no sistema. Ajuste o estoque se tiver na prateleira.`, "err"); return; }
  if (it) it.qtd++; else S.cart.push({ id: p.id, qtd: 1, preco: p.preco });
  renderPdvGrid(); renderCart();
}
function cartTotals() {
  const sub = sum(S.cart, (i) => i.qtd * i.preco);
  const dv = n(String(S.pdv.desc).replace(",", "."));
  const desc = Math.min(sub, S.pdv.descTipo === "%" ? (sub * dv) / 100 : dv);
  const total = Math.max(0, sub - desc);
  const custo = sum(S.cart, (i) => i.qtd * (prodById(i.id)?.custo || 0));
  return { sub, desc, total, custo, nItens: sum(S.cart, (i) => i.qtd) };
}
function renderCart() {
  const t = cartTotals(), cx = sessaoAberta();
  const rec = n(String(S.pdv.recebido).replace(",", "."));
  $("#pdvCart").innerHTML = `
    <div class="card-head"><div class="card-title"><span class="ic">${icon("pdv")}</span>Venda atual <small>${t.nItens} item(ns)</small></div>${S.cart.length ? `<button class="btn btn-xs btn-ghost" data-act="clearCart">${icon("trash")} limpar</button>` : ""}</div>
    ${!cx && S.schema.caixa_sessoes === "ok" ? `<div class="alert warn" style="margin-bottom:10px"><div class="a-ic">${icon("caixa")}</div><div style="flex:1"><b>Caixa fechado</b><p>A venda grava normal, mas não entra na conferência do caixa.</p></div><button class="btn btn-xs" data-act="go" data-view="caixa">abrir</button></div>` : ""}
    <div class="cart-items">${S.cart.map((i) => { const p = prodById(i.id) || { nome: "?" }; return `
      <div class="citem"><div class="cname">${esc(p.nome)}</div><div class="csub">${brl(i.qtd * i.preco)}</div>
        <div class="cctl"><div class="qty"><button data-act="cartQty" data-id="${esc(i.id)}" data-d="-1">−</button><span>${i.qtd}</span><button data-act="cartQty" data-id="${esc(i.id)}" data-d="1">+</button></div>
        <input class="input cprice" type="number" step="0.01" min="0" value="${i.preco}" data-price="${esc(i.id)}" title="Preço unitário (pode ajustar)"></div>
        <button class="btn btn-xs btn-ghost" data-act="cartRemove" data-id="${esc(i.id)}" style="justify-self:end">${icon("x")}</button></div>`; }).join("") || `<div class="empty">${icon("pdv")}Toque nos produtos para adicionar<br><small>Atalhos: <kbd>/</kbd> buscar • <kbd>F2</kbd> finalizar</small></div>`}</div>
    <div class="form-grid mt" style="grid-template-columns:1.3fr 1fr;gap:10px">
      <div class="field"><label>Cliente (opcional)</label><input class="input input-sm" id="pdvCliente" list="pdvCliList" value="${esc(S.pdv.cliente)}" placeholder="Nome ou WhatsApp"><datalist id="pdvCliList">${S.clientes.map((c) => `<option value="${esc(c.nome)}">${esc(fmtPhone(c.whatsapp))}</option>`).join("")}</datalist></div>
      <div class="field"><label>Desconto <span class="seg" style="padding:2px;margin-left:4px;vertical-align:middle">${["R$", "%"].map((k) => `<button style="padding:1px 7px;font-size:.7rem" data-act="descTipo" data-t="${k}" class="${S.pdv.descTipo === k ? "on" : ""}">${k}</button>`).join("")}</span></label><input class="input input-sm" id="pdvDesc" type="number" step="0.01" min="0" value="${esc(S.pdv.desc)}" placeholder="0"></div>
    </div>
    <div class="field mt"><label>Pagamento</label><div class="pay-grid">${PAYMENTS.map((p) => `<button class="pay-btn ${S.pdv.pay === p.k ? "on" : ""}" data-act="pay" data-k="${p.k}">${icon(p.ic)}${p.k}</button>`).join("")}</div></div>
    ${S.pdv.pay === "Dinheiro" ? `<div class="field mt"><label>Valor recebido</label><input class="input input-sm" id="pdvRec" type="number" step="0.01" value="${esc(S.pdv.recebido)}" placeholder="${t.total.toFixed(2)}"></div>${rec > 0 ? `<div class="troco mt"><span>Troco</span><b>${rec >= t.total ? brl(rec - t.total) : "faltam " + brl(t.total - rec)}</b></div>` : ""}` : ""}
    <div class="totals"><div>Subtotal <b>${brl(t.sub)}</b></div>${t.desc ? `<div>Desconto <b class="neg">− ${brl(t.desc)}</b></div>` : ""}${t.custo ? `<div>Lucro estimado <b class="pos">${brl(t.total - t.custo)}</b></div>` : ""}</div>
    <div class="grand"><span>Total</span><b>${brl(t.total)}</b></div>
    <button class="btn btn-primary btn-block" data-act="finishSale" ${S.cart.length ? "" : "disabled"} style="padding:15px;font-size:1rem">${icon("check")} Finalizar venda <kbd style="margin-left:6px;border-color:rgba(0,0,0,.3);color:#1a1000">F2</kbd></button>`;
  const fab = $("#cartFab");
  if (fab) { fab.hidden = !S.cart.length; fab.innerHTML = `${icon("pdv")}<span>${t.nItens} item(ns)</span><b>${brl(t.total)}</b><em>Ver venda ›</em>`; }
  const c = $("#pdvCart");
  $$("[data-price]", c).forEach((inp) => inp.addEventListener("change", () => { const it = S.cart.find((i) => i.id === inp.dataset.price); if (it) { it.preco = Math.max(0, n(inp.value)); renderCart(); } }));
  $("#pdvCliente", c).addEventListener("input", (e) => (S.pdv.cliente = e.target.value));
  $("#pdvDesc", c).addEventListener("change", (e) => { S.pdv.desc = e.target.value; renderCart(); });
  const r = $("#pdvRec", c); r && r.addEventListener("change", (e) => { S.pdv.recebido = e.target.value; renderCart(); });
}
async function finishSale() {
  if (!S.cart.length) return;
  const t = cartTotals();
  const rec = n(String(S.pdv.recebido).replace(",", "."));
  if (S.pdv.pay === "Dinheiro" && rec > 0 && rec < t.total) { toast("Valor recebido menor que o total", "", "err"); return; }
  const cliTxt = S.pdv.cliente.trim();
  const cli = cliTxt ? S.clientes.find((c) => norm(c.nome) === norm(cliTxt) || (digits(cliTxt).length >= 10 && digits(c.whatsapp).endsWith(digits(cliTxt).slice(-10)))) : null;
  const btn = $('[data-act="finishSale"]'); btn.disabled = true; btn.textContent = "Gravando…";
  const { data, error } = await sb.rpc("finalizar_venda_pdv", {
    p_itens: S.cart.map((i) => ({ id: i.id, qtd: i.qtd, preco: i.preco })),
    p_pagamento: S.pdv.pay,
    p_desconto: t.desc,
    p_cliente_id: cli?.id || null,
    p_cliente_nome: cli?.nome || cliTxt || null,
    p_observacao: null,
    p_sessao_id: sessaoAberta()?.id || null
  });
  if (error) { toast("Venda não gravada", errMsg(error), "err", 7000); renderCart(); return; }
  const receipt = { id: data, itens: S.cart.map((i) => ({ ...i, nome: prodById(i.id)?.nome })), ...t, pay: S.pdv.pay, rec, cliente: cli?.nome || cliTxt, zap: cli?.whatsapp, dt: new Date() };
  S.cart = []; S.pdv = { ...S.pdv, desc: "", recebido: "", cliente: "", q: "" };
  const s = $("#pdvSearch"); if (s) s.value = "";
  chime();
  toast("Venda registrada! 🔥", `${brl(t.total)} • ${receipt.pay}`, "ok");
  showReceipt(receipt);
  reload("produtos", "compras", "caixa_movimentos", "estoque_movimentos");
}
function receiptHTML(r) {
  return `<div class="receipt"><div class="c"><b>${esc(String(S.cfg.loja_nome || "Papato Tabacaria").toUpperCase())}</b><br>WhatsApp ${esc(fmtPhone(S.cfg.whatsapp_loja))}</div><hr>
    <div class="r"><span>${shortId(r.id)}</span><span>${r.dt.toLocaleString("pt-BR")}</span></div>${r.cliente ? `<div>Cliente: ${esc(r.cliente)}</div>` : ""}<hr>
    ${r.itens.map((i) => `<div class="r"><span>${i.qtd}x ${esc(i.nome)}</span><span>${brl(i.qtd * i.preco)}</span></div>`).join("")}<hr>
    <div class="r"><span>Subtotal</span><span>${brl(r.sub)}</span></div>${r.desc ? `<div class="r"><span>Desconto</span><span>-${brl(r.desc)}</span></div>` : ""}
    <div class="r"><b>TOTAL</b><b>${brl(r.total)}</b></div><div class="r"><span>Pagamento</span><span>${esc(r.pay)}</span></div>
    ${r.pay === "Dinheiro" && r.rec ? `<div class="r"><span>Recebido</span><span>${brl(r.rec)}</span></div><div class="r"><span>Troco</span><span>${brl(r.rec - r.total)}</span></div>` : ""}
    <hr><div class="c">Valeu pela preferência! 🍯🐝<br><small>Documento sem valor fiscal</small></div></div>`;
}
function showReceipt(r) {
  const msg = `Salve, ${r.cliente || ""}! 🍯 Seu comprovante da Papato Tabacaria:\n\n${r.itens.map((i) => `• ${i.qtd}x ${i.nome} — ${brl(i.qtd * i.preco)}`).join("\n")}\n${r.desc ? `Desconto: -${brl(r.desc)}\n` : ""}*Total: ${brl(r.total)}* (${r.pay})\n\nValeu pela preferência! 🐝`;
  openModal({
    title: "Venda concluída 🔥", size: "small", body: receiptHTML(r),
    foot: `<button class="btn left" data-act="printReceipt">${icon("print")} Imprimir</button>${r.zap ? `<a class="btn btn-green" href="${waLink(r.zap, msg)}" target="_blank" rel="noopener">${icon("zap")} WhatsApp</a>` : ""}<button class="btn btn-primary" data-act="closeModal">Nova venda</button>`
  });
  window.__lastReceipt = r;
}
function printHTML(title, inner) {
  const w = window.open("", "_blank", "width=420,height=700");
  if (!w) { toast("Libere pop-ups para imprimir", "", "err"); return; }
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:'Courier New',monospace;font-size:12px;margin:10px;color:#000}.receipt{width:280px}.c{text-align:center}.r{display:flex;justify-content:space-between;gap:8px}hr{border:0;border-top:1px dashed #000;margin:6px 0}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ccc;padding:4px;text-align:left;font-family:Arial;font-size:12px}</style></head><body>${inner}<script>setTimeout(()=>{print();},300)<\/script></body></html>`);
  w.document.close();
}

/* =================================================================== PEDIDOS */
RENDER.pedidos = (el) => {
  const f = S.ped;
  const since = f.periodo === "tudo" ? new Date(0) : addDays(new Date(), -n(f.periodo));
  const base = S.compras.filter((c) => c.dt >= since && (f.origem === "todas" || c.origem === f.origem));
  const q = norm(f.q);
  const list = base.filter((c) => (f.status === "todos" || c.status === f.status) && (!q || norm(shortId(c.id) + " " + compraCliente(c) + " " + compraZap(c) + " " + c.itens.map((i) => i.nome).join(" ")).includes(q)));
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
    <div class="table-wrap"><table class="tbl"><thead><tr><th>Pedido</th><th>Data</th><th>Cliente</th><th>Origem</th><th>Itens</th><th>Pagamento</th><th class="num">Total</th><th>Status</th><th></th></tr></thead><tbody>
    ${list.slice(0, 200).map((c) => `<tr class="click" data-act="openOrder" data-id="${c.id}">
      <td class="strong">${shortId(c.id)}</td><td class="muted">${fDateTime(c.dt)}</td>
      <td>${esc(compraCliente(c))}${compraZap(c) ? `<div class="dim" style="font-size:.76rem">${esc(fmtPhone(compraZap(c)))}</div>` : ""}</td>
      <td>${origemPill(c.origem)}</td>
      <td class="muted" style="max-width:240px">${c.itens.length ? esc(c.itens.slice(0, 2).map((i) => `${i.qtd}x ${i.nome}`).join(", ")) + (c.itens.length > 2 ? ` +${c.itens.length - 2}` : "") : `${c.qtd} item(ns)`}</td>
      <td>${esc(c.forma_pagamento || "—")}</td><td class="num strong">${brl(c.total)}</td><td>${statusPill(c.status)}</td>
      <td><div class="actions">${compraZap(c) ? `<a class="btn btn-xs btn-green" href="${waLink(compraZap(c), `Salve, ${compraCliente(c)}! 🍯 Aqui é da Papato Tabacaria sobre seu pedido ${shortId(c.id)}.`)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${icon("zap")}</a>` : ""}</div></td></tr>`).join("") || `<tr><td colspan="9">${emptyState("Nenhum pedido com esses filtros")}</td></tr>`}
    </tbody></table></div>
    ${list.length > 200 ? `<p class="hint mt">Mostrando 200 de ${list.length}. Use os filtros para refinar.</p>` : ""}
  </div>`;
  const qi = $("#pedQ", el);
  qi.addEventListener("input", debounce(() => { S.ped.q = qi.value; RENDER.pedidos(el); const x = $("#pedQ", el); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }, 250));
  $("#pedOrig", el).onchange = (e) => { S.ped.origem = e.target.value; RENDER.pedidos(el); };
  $("#pedPer", el).onchange = (e) => { S.ped.periodo = e.target.value; RENDER.pedidos(el); };
  countUp(el);
};
function openOrder(id) {
  const c = S.compras.find((x) => String(x.id) === String(id)); if (!c) return;
  const steps = ["pendente", "confirmado", "separando", "enviado", "concluido"];
  const cur = STATUS[c.status]?.step ?? 0;
  const zap = compraZap(c);
  const lucro = c.custo ? c.total - c.custo : null;
  const msgs = {
    confirmar: `Salve, ${compraCliente(c)}! 🍯 Recebemos seu pedido ${shortId(c.id)} (${brl(c.total)}). Já já confirmo a entrega/retirada com você!`,
    saiu: `Salve, ${compraCliente(c)}! 🛵 Seu pedido ${shortId(c.id)} saiu pra entrega. Qualquer coisa chama aqui!`,
    pronto: `Salve, ${compraCliente(c)}! ✅ Seu pedido ${shortId(c.id)} tá separado e pronto pra retirada na Papato.`
  };
  openDrawer(`
    <div class="modal-head"><h3>Pedido ${shortId(c.id)}</h3>${statusPill(c.status)}<button class="icon-btn" data-act="closeDrawer">${icon("x")}</button></div>
    <div class="modal-body">
      ${c.status !== "cancelado" ? `<div class="stepper">${steps.map((s, i) => `<div class="${i <= cur ? "done" : ""}"><i></i>${STATUS[s].label}</div>`).join("")}</div>` : `<div class="banner" style="margin-bottom:14px">${icon("x")}<div><b>Pedido cancelado</b><p>${esc(c.observacao || "")}</p></div></div>`}
      <dl class="kv">
        <dt>Data</dt><dd>${c.dt.toLocaleString("pt-BR")}</dd>
        <dt>Origem</dt><dd>${origemPill(c.origem)}</dd>
        <dt>Cliente</dt><dd>${esc(compraCliente(c))}</dd>
        ${zap ? `<dt>WhatsApp</dt><dd><a href="${waLink(zap)}" target="_blank" rel="noopener">${esc(fmtPhone(zap))}</a></dd>` : ""}
        <dt>Pagamento</dt><dd>${esc(c.forma_pagamento || "a definir")}</dd>
        ${n(c.desconto) ? `<dt>Desconto</dt><dd class="neg">− ${brl(c.desconto)}</dd>` : ""}
        <dt>Total</dt><dd class="honey-t" style="font-family:var(--font-display);font-size:1.3rem">${brl(c.total)}</dd>
        ${lucro != null ? `<dt>Lucro estimado</dt><dd class="pos">${brl(lucro)} (${pct((lucro / (c.total || 1)) * 100)})</dd>` : ""}
      </dl>
      <div class="card mt" style="padding:12px">
        <div class="card-title" style="margin-bottom:8px">Itens</div>
        ${c.itens.length ? `<table class="tbl"><tbody>${c.itens.map((i) => { const p = prodById(i.id); return `<tr><td><div class="prod-cell" style="min-width:0">${thumb(p || { categoria: i.categoria })}<div><b>${esc(i.nome)}</b><div class="dim" style="font-size:.75rem">${brl(i.preco)} un</div></div></div></td><td class="num">${i.qtd}x</td><td class="num strong">${brl(i.subtotal ?? i.preco * i.qtd)}</td></tr>`; }).join("")}</tbody></table>`
        : `<p class="muted" style="font-size:.86rem">${c.qtd} item(ns). Este pedido foi gravado antes da correção do site, então a lista de produtos não foi salva — confira no WhatsApp.</p>`}
      </div>
      ${c.status !== "cancelado" ? `
      <div class="form-grid mt">
        <div class="field"><label>Status</label><select class="input" id="ordStatus">${Object.entries(STATUS).filter(([k]) => k !== "cancelado").map(([k, v]) => `<option value="${k}" ${c.status === k ? "selected" : ""}>${v.label}</option>`).join("")}</select></div>
        <div class="field"><label>Forma de pagamento</label><select class="input" id="ordPay"><option value="">a definir</option>${PAYMENTS.map((p) => `<option ${c.forma_pagamento === p.k ? "selected" : ""}>${p.k}</option>`).join("")}</select></div>
      </div>
      <button class="btn btn-primary btn-block mt" data-act="saveOrder" data-id="${c.id}">${icon("check")} Salvar status</button>` : ""}
      ${zap ? `<div class="field mt"><label>Mensagens rápidas</label><div class="chips">
        <a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="${waLink(zap, msgs.confirmar)}">${icon("zap")} Recebido</a>
        <a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="${waLink(zap, msgs.pronto)}">${icon("zap")} Pronto p/ retirar</a>
        <a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="${waLink(zap, msgs.saiu)}">${icon("zap")} Saiu p/ entrega</a></div></div>` : ""}
    </div>
    <div class="modal-foot">
      ${c.status !== "cancelado" ? `<button class="btn btn-danger left" data-act="cancelOrder" data-id="${c.id}">${icon("x")} Cancelar pedido</button>` : ""}
      <button class="btn" data-act="printOrder" data-id="${c.id}">${icon("print")} Imprimir</button>
    </div>`);
}
async function saveOrder(id) {
  const status = $("#ordStatus").value, pay = $("#ordPay").value || null;
  const { error } = await sb.from("compras").update({ status, forma_pagamento: pay }).eq("id", id);
  if (error) return toast("Erro ao salvar", errMsg(error), "err");
  toast("Pedido atualizado", `${shortId(id)} → ${STATUS[status].label}`, "ok");
  closeDrawer(); reload("compras");
}
async function cancelOrder(id) {
  const c = S.compras.find((x) => String(x.id) === String(id));
  const motivo = await promptBox("Cancelar pedido " + shortId(id), "Motivo (aparece no histórico)", { placeholder: "ex: cliente desistiu", ok: "Cancelar pedido" });
  if (motivo === null) return;
  const { error } = await sb.rpc("cancelar_pedido", { p_id: id, p_motivo: motivo || null });
  if (error) return toast("Erro ao cancelar", errMsg(error), "err");
  toast("Pedido cancelado", c?.itens.length ? "Estoque devolvido automaticamente." : "Pedido antigo sem itens: ajuste o estoque manualmente se precisar.", "ok", 6000);
  closeDrawer(); reload("compras", "produtos", "estoque_movimentos", "caixa_movimentos");
}

/* =================================================================== CAIXA */
RENDER.caixa = (el) => {
  if (S.schema.caixa_sessoes !== "ok") { el.innerHTML = `<div class="card">${emptyState("O módulo de Caixa precisa do arquivo <b>sql/01_estrutura.sql</b> instalado no Supabase.", "database")}</div>`; return; }
  const cx = sessaoAberta();
  const hist = S.sessoes.filter((s) => s.status === "fechado").slice(0, 30);
  if (!cx) {
    el.innerHTML = `
    <div class="card caixa-closed mb">
      <div class="big-ic">${icon("lock")}</div>
      <h3>Caixa fechado</h3>
      <p class="muted">Abra o caixa com o valor do troco que está na gaveta.</p>
      <div class="caixa-open-form"><input class="input" id="cxAbertura" type="number" step="0.01" min="0" placeholder="Fundo de troco (R$)"><button class="btn btn-primary" data-act="openCaixa">${icon("caixa")} Abrir caixa</button></div>
    </div>${caixaHistory(hist)}`;
    return;
  }
  const movs = S.caixaMovs.filter((m) => m.sessao_id === cx.id);
  const by = (t) => movs.filter((m) => m.tipo === t);
  const vendas = movs.filter((m) => m.tipo === "venda" || m.tipo === "estorno");
  const dinheiro = sum(vendas.filter((m) => norm(m.forma_pagamento) === "dinheiro"), (m) => m.valor);
  const outras = sum(vendas.filter((m) => norm(m.forma_pagamento) !== "dinheiro"), (m) => m.valor);
  const sup = sum(by("suprimento"), (m) => m.valor), san = sum(by("sangria"), (m) => m.valor);
  const esperado = n(cx.valor_abertura) + dinheiro + sup - san;
  const porForma = Object.entries(groupBy(vendas, (m) => m.forma_pagamento || "Outros")).map(([k, v]) => ({ label: k, v: sum(v, (m) => m.valor) }));
  el.innerHTML = `
  <div class="banner warn">${icon("caixa")}<div style="flex:1"><b>Caixa aberto desde ${fDateTime(cx.aberto_em)}</b><p>${relTime(cx.aberto_em)} • ${by("venda").length} venda(s) nesta sessão</p></div><button class="btn btn-primary" data-act="closeCaixa">${icon("lock")} Fechar caixa</button></div>
  <div class="grid g-kpi six">
    ${kpi({ label: "Fundo de troco", value: cx.valor_abertura, ic: "cash" })}
    ${kpi({ label: "Vendas em dinheiro", value: dinheiro, ic: "cash", color: "rgba(61,220,132,.2)" })}
    ${kpi({ label: "PIX / cartão / outros", value: outras, ic: "card", color: "rgba(78,168,255,.2)" })}
    ${kpi({ label: "Suprimentos", value: sup, ic: "in" })}
    ${kpi({ label: "Sangrias", value: san, ic: "out", color: "rgba(255,92,97,.2)" })}
    ${kpi({ label: "Esperado na gaveta", value: esperado, ic: "caixa", foot: "dinheiro físico" })}
  </div>
  <div class="grid g-12 mt">
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("cash")}</span>Movimentar</div></div>
      <div class="field"><label>Tipo</label><div class="seg" id="cxTipoSeg"><button class="on" data-cxt="sangria">Sangria (retirada)</button><button data-cxt="suprimento">Suprimento (entrada)</button></div></div>
      <div class="field mt"><label>Valor</label><input class="input" id="cxValor" type="number" step="0.01" min="0" placeholder="R$ 0,00"></div>
      <div class="field mt"><label>Motivo</label><input class="input" id="cxDesc" placeholder="ex: pagamento motoboy, depósito, troco"></div>
      <button class="btn btn-primary btn-block mt" data-act="caixaMov">${icon("check")} Registrar</button>
      <div class="mt">${donut(porForma, { center: brlShort(dinheiro + outras), sub: "VENDAS" })}</div>
    </div>
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("list")}</span>Movimentos da sessão</div></div>
      <div class="table-wrap"><table class="tbl"><thead><tr><th>Hora</th><th>Tipo</th><th>Descrição</th><th>Forma</th><th class="num">Valor</th></tr></thead><tbody>
      ${movs.map((m) => `<tr><td class="muted">${fTime(m.criado_em)}</td><td>${m.tipo === "venda" ? '<span class="pill green">Venda</span>' : m.tipo === "sangria" ? '<span class="pill red">Sangria</span>' : m.tipo === "estorno" ? '<span class="pill red">Estorno</span>' : '<span class="pill blue">Suprimento</span>'}</td><td>${m.compra_id ? `<a href="#" data-act="openOrder" data-id="${m.compra_id}">${shortId(m.compra_id)}</a> ` : ""}${esc(m.descricao || "")}</td><td>${esc(m.forma_pagamento || "—")}</td><td class="num strong ${m.tipo === "sangria" || m.valor < 0 ? "neg" : "pos"}">${m.tipo === "sangria" ? "−" : ""}${brl(Math.abs(m.valor))}</td></tr>`).join("") || `<tr><td colspan="5">${emptyState("Sem movimentos ainda")}</td></tr>`}
      </tbody></table></div>
    </div>
  </div>
  <div class="mt">${caixaHistory(hist)}</div>`;
  $$("#cxTipoSeg button", el).forEach((b) => b.onclick = () => { $$("#cxTipoSeg button", el).forEach((x) => x.classList.toggle("on", x === b)); });
  el.dataset.esperado = esperado;
  countUp(el);
};
function caixaHistory(hist) {
  return `<div class="card"><div class="card-head"><div class="card-title"><span class="ic">${icon("clock")}</span>Fechamentos anteriores</div></div>
  <div class="table-wrap"><table class="tbl"><thead><tr><th>Abertura</th><th>Fechamento</th><th class="num">Fundo</th><th class="num">Esperado</th><th class="num">Contado</th><th class="num">Diferença</th><th>Obs.</th></tr></thead><tbody>
  ${hist.map((s) => `<tr><td>${fDateTime(s.aberto_em)}</td><td>${fDateTime(s.fechado_em)}</td><td class="num">${brl(s.valor_abertura)}</td><td class="num">${brl(s.valor_esperado)}</td><td class="num strong">${brl(s.valor_contado)}</td><td class="num strong ${n(s.diferenca) < -0.009 ? "neg" : n(s.diferenca) > 0.009 ? "honey-t" : "pos"}">${n(s.diferenca) > 0 ? "+" : ""}${brl(s.diferenca)}</td><td class="muted">${esc(s.observacao || "")}</td></tr>`).join("") || `<tr><td colspan="7">${emptyState("Nenhum fechamento ainda")}</td></tr>`}
  </tbody></table></div></div>`;
}
async function openCaixa() {
  const v = n($("#cxAbertura").value);
  const { error } = await sb.from("caixa_sessoes").insert({ valor_abertura: v, status: "aberto" });
  if (error) return toast("Erro ao abrir caixa", errMsg(error), "err");
  toast("Caixa aberto", `Fundo de troco: ${brl(v)}`, "ok");
  reload("caixa_sessoes", "caixa_movimentos");
}
async function caixaMov() {
  const cx = sessaoAberta(); if (!cx) return;
  const tipo = $("#cxTipoSeg .on").dataset.cxt, valor = n($("#cxValor").value), descricao = $("#cxDesc").value.trim();
  if (valor <= 0) return toast("Informe um valor", "", "err");
  const { error } = await sb.from("caixa_movimentos").insert({ sessao_id: cx.id, tipo, valor, descricao: descricao || (tipo === "sangria" ? "Sangria" : "Suprimento"), forma_pagamento: "Dinheiro" });
  if (error) return toast("Erro", errMsg(error), "err");
  toast(tipo === "sangria" ? "Sangria registrada" : "Suprimento registrado", brl(valor), "ok");
  reload("caixa_movimentos");
}
async function closeCaixa() {
  const cx = sessaoAberta(); if (!cx) return;
  const esperado = n($("#view-caixa").dataset.esperado);
  openModal({
    title: "Fechar caixa", size: "small",
    body: `<p class="muted">Conte o dinheiro físico da gaveta e informe abaixo.</p>
      <div class="grand mt"><span>Esperado</span><b>${brl(esperado)}</b></div>
      <div class="field"><label>Valor contado na gaveta</label><input class="input" id="cxContado" type="number" step="0.01" autofocus></div>
      <div id="cxDif" class="mt"></div>
      <div class="field mt"><label>Observação</label><input class="input" id="cxObs" placeholder="opcional"></div>`,
    foot: `<button class="btn btn-ghost" data-act="closeModal">Voltar</button><button class="btn btn-primary" id="cxConfirm">${icon("lock")} Fechar caixa</button>`,
    onOpen: (m) => {
      const inp = $("#cxContado", m);
      inp.addEventListener("input", () => { const d = n(inp.value) - esperado; $("#cxDif", m).innerHTML = inp.value === "" ? "" : `<div class="troco" style="${d < -0.009 ? "color:var(--red);border-color:rgba(255,92,97,.35);background:rgba(255,92,97,.08)" : ""}"><span>${Math.abs(d) < 0.01 ? "Bateu certinho ✅" : d < 0 ? "Faltando" : "Sobrando"}</span><b>${brl(Math.abs(d))}</b></div>`; });
      $("#cxConfirm", m).onclick = async () => {
        if (inp.value === "") return toast("Informe o valor contado", "", "err");
        const contado = n(inp.value);
        const { error } = await sb.from("caixa_sessoes").update({ status: "fechado", fechado_em: new Date().toISOString(), valor_esperado: esperado, valor_contado: contado, diferenca: contado - esperado, observacao: $("#cxObs", m).value || null }).eq("id", cx.id);
        if (error) return toast("Erro ao fechar", errMsg(error), "err");
        closeModal(); toast("Caixa fechado", `Diferença: ${brl(contado - esperado)}`, Math.abs(contado - esperado) < 0.01 ? "ok" : "info", 6000);
        reload("caixa_sessoes");
      };
    }
  });
}

/* =================================================================== PRODUTOS */
RENDER.produtos = (el) => {
  const f = S.prod, q = norm(f.q);
  const sold30 = {}; S.produtos.forEach((p) => (sold30[p.id] = soldUnits(p.id, 30)));
  let list = S.produtos.filter((p) => (f.cat === "todas" || p.categoria === f.cat) && (!q || norm(p.nome + " " + p.codigo + " " + p.categoria + " " + p.descricao).includes(q)));
  const mg = (p) => (p.preco > 0 && p.custo > 0 ? ((p.preco - p.custo) / p.preco) * 100 : -1);
  const sorters = { nome: (a, b) => a.nome.localeCompare(b.nome), preco: (a, b) => b.preco - a.preco, estoque: (a, b) => a.estoque - b.estoque, margem: (a, b) => mg(b) - mg(a), vendidos: (a, b) => sold30[b.id] - sold30[a.id] };
  list.sort(sorters[f.sort] || sorters.nome);
  const counts = groupBy(S.produtos, (p) => p.categoria);
  const comCusto = S.produtos.filter((p) => p.custo > 0 && p.preco > 0);
  const margemMedia = comCusto.length ? sum(comCusto, mg) / comCusto.length : 0;
  const faltando = siteMissing();
  el.innerHTML = `
  ${faltando.length ? `<div class="banner warn">${icon("globe")}<div style="flex:1"><b>${faltando.length} produto(s) do site ainda não estão no painel</b><p>Eles estavam escritos direto no código do site. Importe para controlar preço, estoque e foto por aqui (preço, foto e descrição vêm do site; confira o estoque depois).</p></div><button class="btn btn-primary" data-act="importSite">${icon("download")} Importar do site</button></div>` : ""}
  <div class="grid g-kpi mb">
    ${kpi({ label: "Produtos", value: S.produtos.length, fmt: "int", ic: "produtos", foot: `${Object.keys(counts).length} categorias` })}
    ${kpi({ label: "Margem média", value: margemMedia, fmt: "pct", ic: "percent", foot: `${comCusto.length} com custo cadastrado`, color: "rgba(61,220,132,.2)" })}
    ${kpi({ label: "Esgotados", value: S.produtos.filter((p) => p.estoque <= 0).length, fmt: "int", ic: "alert", foot: "aparecem como esgotado no site", color: "rgba(255,92,97,.2)" })}
    ${kpi({ label: "Sem foto", value: S.produtos.filter((p) => !p.imagem).length, fmt: "int", ic: "image", foot: "foto vende mais no site" })}
  </div>
  <div class="card">
    <div class="toolbar">
      <div class="input-wrap grow">${icon("search")}<input class="input" id="prodQ" value="${esc(f.q)}" placeholder="Buscar produto, código, categoria…"></div>
      <select class="input" id="prodSort" style="width:auto">${[["nome", "A → Z"], ["preco", "Maior preço"], ["estoque", "Menor estoque"], ["margem", "Maior margem"], ["vendidos", "Mais vendidos (30d)"]].map(([k, l]) => `<option value="${k}" ${f.sort === k ? "selected" : ""}>${l}</option>`).join("")}</select>
      <div class="seg"><button data-act="prodMode" data-m="grid" class="${f.mode === "grid" ? "on" : ""}" title="Cards">${icon("grid", 'width="15" height="15"')}</button><button data-act="prodMode" data-m="table" class="${f.mode === "table" ? "on" : ""}" title="Tabela">${icon("list", 'width="15" height="15"')}</button></div>
      <button class="btn" data-act="exportProdutos">${icon("download")} CSV</button>
      <button class="btn btn-primary" data-act="newProduct">${icon("plus")} Novo produto</button>
    </div>
    <div class="chips mb">${[["todas", "Todas", S.produtos.length], ...cats().filter((c) => counts[c]).map((c) => [c, catLabel(c), counts[c].length])].map(([k, l, c]) => `<button class="chip ${f.cat === k ? "on" : ""}" data-act="prodCat" data-c="${esc(k)}">${esc(l)}<b>${c}</b></button>`).join("")}</div>
    ${f.mode === "grid" ? `<div class="prod-grid">${list.map((p) => `
      <div class="prod">
        <div class="ptags">${p.estoque <= 0 ? '<span class="pill red">Esgotado</span>' : p.estoque <= p.minimo ? `<span class="pill amber">${p.estoque} un • baixo</span>` : `<span class="pill green">${p.estoque} un</span>`}${p.destaque ? '<span class="pill amber nodot">★ destaque</span>' : ""}</div>
        <div class="pimg">${p.imagem ? `<img src="${esc(p.imagem)}" alt="" loading="lazy" onerror="this.remove()">` : esc(prodIcon(p))}</div>
        <div class="pbody">
          <span class="dim" style="font-size:.72rem;text-transform:uppercase;letter-spacing:1px">${esc(catLabel(p.categoria))}</span>
          <div class="pname">${esc(p.nome)}</div>
          <div class="prow"><span class="pprice">${brl(p.preco)}</span><span class="pmargin">${p.custo > 0 ? `custo ${brl(p.custo)} • <b class="${mg(p) < 30 ? "neg" : "pos"}">${pct(mg(p))}</b>` : '<span class="honey-t">⚠ sem custo</span>'}</span></div>
          <div class="pfoot"><button class="btn btn-sm" data-act="editProduct" data-id="${esc(p.id)}">${icon("edit")} Editar</button><button class="btn btn-sm" data-act="stockMove" data-id="${esc(p.id)}" title="Entrada / ajuste">${icon("estoque")}</button><button class="btn btn-sm btn-danger" data-act="delProduct" data-id="${esc(p.id)}" title="Excluir">${icon("trash")}</button></div>
        </div>
      </div>`).join("") || emptyState("Nenhum produto encontrado", "search")}</div>`
    : `<div class="table-wrap"><table class="tbl"><thead><tr><th>Produto</th><th>Categoria</th><th class="num">Custo</th><th class="num">Preço</th><th class="num">Margem</th><th class="num">Estoque</th><th class="num">Vend. 30d</th><th></th></tr></thead><tbody>
      ${list.map((p) => `<tr><td><div class="prod-cell">${thumb(p)}<div><b>${esc(p.nome)}</b><div class="dim" style="font-size:.74rem">${esc(p.codigo || p.id)}</div></div></div></td><td>${esc(catLabel(p.categoria))}</td><td class="num">${p.custo ? brl(p.custo) : '<span class="honey-t">—</span>'}</td><td class="num strong">${brl(p.preco)}</td><td class="num ${mg(p) < 0 ? "dim" : mg(p) < 30 ? "neg" : "pos"}">${mg(p) < 0 ? "—" : pct(mg(p))}</td><td class="num ${p.estoque <= p.minimo ? "neg" : ""}">${p.estoque}</td><td class="num">${sold30[p.id]}</td><td><div class="actions"><button class="btn btn-xs" data-act="editProduct" data-id="${esc(p.id)}">${icon("edit")}</button><button class="btn btn-xs" data-act="stockMove" data-id="${esc(p.id)}">${icon("estoque")}</button><button class="btn btn-xs btn-danger" data-act="delProduct" data-id="${esc(p.id)}">${icon("trash")}</button></div></td></tr>`).join("") || `<tr><td colspan="8">${emptyState("Nenhum produto")}</td></tr>`}
      </tbody></table></div>`}
  </div>`;
  const qi = $("#prodQ", el);
  qi.addEventListener("input", debounce(() => { S.prod.q = qi.value; RENDER.produtos(el); const x = $("#prodQ", el); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }, 250));
  $("#prodSort", el).onchange = (e) => { S.prod.sort = e.target.value; RENDER.produtos(el); };
  countUp(el);
};
function productForm(p = null) {
  const isNew = !p;
  p = p || { nome: "", categoria: S.prod.cat !== "todas" ? S.prod.cat : "acessorios", preco: "", custo: "", estoque: 0, minimo: 3, codigo: "", descricao: "", icon: "", imagem: "", in_stock: true, destaque: false, fornecedor_id: null };
  const paused = p.in_stock === false && p.estoque > 0;
  openModal({
    title: isNew ? "Novo produto" : "Editar produto", size: "wide",
    body: `
    <div class="photo-drop mb" id="photoDrop">
      <div class="thumb" id="photoPrev">${p.imagem ? `<img src="${esc(p.imagem)}" alt="">` : esc(prodIcon(p))}</div>
      <div style="flex:1"><b>Foto do produto</b><p class="hint">Clique ou arraste uma imagem. Ela é otimizada e vai direto pro site.</p><input type="file" id="photoFile" accept="image/*" hidden></div>
      ${p.imagem ? `<button class="btn btn-xs btn-ghost" type="button" id="photoRemove">remover</button>` : ""}
    </div>
    <div class="form-grid">
      <div class="field full"><label>Nome *</label><input class="input" id="fNome" value="${esc(p.nome)}" placeholder="ex: Seda 4:20 Black King Size" autofocus></div>
      <div class="field"><label>Categoria *</label><input class="input" id="fCat" list="catList" value="${esc(p.categoria)}"><datalist id="catList">${cats().map((c) => `<option value="${esc(c)}">${esc(catLabel(c))}</option>`).join("")}</datalist><span class="hint">Escolha uma ou digite uma nova</span></div>
      <div class="field"><label>Código / SKU</label><input class="input" id="fCod" value="${esc(p.codigo || "")}" placeholder="código de barras (opcional)"></div>
      <div class="field"><label>Preço de venda (R$) *</label><input class="input" id="fPreco" type="number" step="0.01" min="0" value="${esc(p.preco)}"></div>
      <div class="field"><label>Custo (R$)</label><input class="input" id="fCusto" type="number" step="0.01" min="0" value="${esc(p.custo || "")}" placeholder="quanto você paga"></div>
      <div class="field full"><div class="troco" id="fMargem" style="color:var(--honey-2);border-color:var(--line-2);background:rgba(255,180,0,.06)"></div></div>
      <div class="field"><label>${isNew ? "Estoque inicial" : "Estoque atual"}</label><input class="input" id="fEst" type="number" step="1" min="0" value="${esc(p.estoque)}">${isNew ? "" : '<span class="hint">Se mudar, fica registrado como ajuste no histórico</span>'}</div>
      <div class="field"><label>Estoque mínimo (alerta)</label><input class="input" id="fMin" type="number" step="1" min="0" value="${esc(p.minimo)}"></div>
      <div class="field"><label>Fornecedor</label><select class="input" id="fForn"><option value="">—</option>${S.fornecedores.map((f) => `<option value="${f.id}" ${p.fornecedor_id === f.id ? "selected" : ""}>${esc(f.nome)}</option>`).join("")}</select></div>
      <div class="field"><label>Ícone (sem foto)</label><input class="input" id="fIcon" value="${esc(p.icon && p.icon !== "🍯" ? p.icon : "")}" placeholder="emoji, ex: 🔥" maxlength="4"></div>
      <div class="field full"><label>Descrição (aparece no site)</label><textarea class="input" id="fDesc" placeholder="Detalhes, medidas, material…">${esc(p.descricao || "")}</textarea></div>
      <div class="field full"><label>Link da foto (opcional)</label><input class="input" id="fImg" value="${esc(p.imagem || "")}" placeholder="https://…"></div>
      <div class="field"><label class="switch"><input type="checkbox" id="fDest" ${p.destaque ? "checked" : ""}><i></i>Produto em destaque</label></div>
      <div class="field"><label class="switch"><input type="checkbox" id="fPause" ${paused ? "checked" : ""}><i></i>Pausar no site (mostrar esgotado)</label></div>
    </div>`,
    foot: `<button class="btn btn-ghost" data-act="closeModal">Cancelar</button><button class="btn btn-primary" id="fSave">${icon("check")} ${isNew ? "Cadastrar e publicar" : "Salvar alterações"}</button>`,
    onOpen: (m) => {
      const upd = () => {
        const pr = n($("#fPreco", m).value), cu = n($("#fCusto", m).value);
        $("#fMargem", m).innerHTML = pr > 0 && cu > 0 ? `<span>Lucro por unidade ${brl(pr - cu)}</span><b>margem ${pct(((pr - cu) / pr) * 100, 1)} • markup ${pct(((pr - cu) / cu) * 100)}</b>` : `<span>Informe preço e custo para ver a margem</span><b>—</b>`;
      };
      ["#fPreco", "#fCusto"].forEach((s) => $(s, m).addEventListener("input", upd)); upd();
      let file = null, removed = false;
      const drop = $("#photoDrop", m), fi = $("#photoFile", m);
      const setFile = (f) => { if (!f || !f.type.startsWith("image/")) return; file = f; removed = false; $("#photoPrev", m).innerHTML = `<img src="${URL.createObjectURL(f)}" alt="">`; };
      drop.addEventListener("click", (e) => { if (e.target.id !== "photoRemove") fi.click(); });
      fi.addEventListener("change", () => setFile(fi.files[0]));
      drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("drag"); });
      drop.addEventListener("dragleave", () => drop.classList.remove("drag"));
      drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("drag"); setFile(e.dataTransfer.files[0]); });
      const rm = $("#photoRemove", m); rm && rm.addEventListener("click", (e) => { e.stopPropagation(); removed = true; file = null; $("#fImg", m).value = ""; $("#photoPrev", m).textContent = prodIcon(p); });
      $("#fSave", m).onclick = async () => {
        const nome = $("#fNome", m).value.trim(), categoria = slug($("#fCat", m).value).replace(/-/g, "_") || "acessorios";
        const preco = n($("#fPreco", m).value), estoque = Math.max(0, Math.round(n($("#fEst", m).value)));
        if (!nome) return toast("Informe o nome", "", "err");
        if (preco <= 0 && !(await confirmBox("Preço zerado", "No site vai aparecer “Sob consulta”. Continuar?"))) return;
        const btn = $("#fSave", m); btn.disabled = true; btn.textContent = "Salvando…";
        const id = isNew ? `${slug(nome).slice(0, 48)}-${Date.now().toString(36).slice(-4)}` : p.id;
        let imagem = removed ? "" : $("#fImg", m).value.trim();
        if (file) {
          try { imagem = await uploadPhoto(file, id); }
          catch (e) { btn.disabled = false; btn.textContent = "Salvar"; return toast("Falha ao enviar a foto", errMsg(e) + " (o bucket “produtos” é criado pelo sql/01)", "err", 8000); }
        }
        const pausar = $("#fPause", m).checked;
        const row = {
          id, nome, categoria, label: !isNew && p.categoria === categoria && p.label && p.label !== p.categoria ? p.label : catLabel(categoria), preco, custo: n($("#fCusto", m).value),
          minimo: Math.max(0, Math.round(n($("#fMin", m).value))), codigo: $("#fCod", m).value.trim() || null,
          descricao: $("#fDesc", m).value.trim(), icon: $("#fIcon", m).value.trim() || CAT_ICON[categoria] || "🍯",
          imagem, destaque: $("#fDest", m).checked, fornecedor_id: $("#fForn", m).value || null,
          updated_at: new Date().toISOString()
        };
        if (isNew) { row.estoque = estoque; row.in_stock = !pausar && estoque > 0; }
        else row.in_stock = !pausar && (estoque > 0);
        let { error } = isNew ? await sb.from("produtos").insert(row) : await sb.from("produtos").update(row).eq("id", id);
        if (error && /codigo|fornecedor_id|destaque/.test(error.message)) {
          // banco ainda sem as colunas novas: salva só o básico
          ["codigo", "fornecedor_id", "destaque"].forEach((k) => delete row[k]);
          ({ error } = isNew ? await sb.from("produtos").insert(row) : await sb.from("produtos").update(row).eq("id", id));
        }
        if (error) { btn.disabled = false; btn.textContent = "Tentar de novo"; return toast("Erro ao salvar", errMsg(error), "err", 7000); }
        if (!isNew && estoque !== p.estoque) {
          const r = await sb.rpc("movimentar_estoque", { p_produto_id: id, p_tipo: "ajuste", p_quantidade: estoque, p_motivo: "Ajuste no cadastro" });
          if (r.error) await sb.from("produtos").update({ estoque, in_stock: !pausar && estoque > 0 }).eq("id", id);
        }
        if (isNew && estoque > 0) await sb.from("estoque_movimentos").insert({ produto_id: id, produto_nome: nome, tipo: "entrada", quantidade: estoque, estoque_apos: estoque, custo_unit: row.custo, motivo: "Estoque inicial" }).then(() => {}, () => {});
        closeModal();
        toast(isNew ? "Produto cadastrado" : "Produto atualizado", `${nome} já está no site`, "ok");
        reload("produtos", "estoque_movimentos");
      };
    }
  });
}
/* ---- Catálogo que estava fixo no código do site (produtos/catalogo-site.json) ---- */
let SITE_CAT = null;
async function loadSiteCatalog() {
  if (SITE_CAT) return SITE_CAT;
  try { const r = await fetch("produtos/catalogo-site.json", { cache: "no-cache" }); SITE_CAT = r.ok ? await r.json() : []; }
  catch { SITE_CAT = []; }
  return SITE_CAT;
}
function siteMissing() {
  if (!SITE_CAT) { loadSiteCatalog().then((c) => c.length && S.produtos.length && renderView(true)); return []; }
  if (S.schema.produtos !== "ok") return [];
  return SITE_CAT.filter((p) => !prodById(p.id));
}
async function importSite() {
  const cat = await loadSiteCatalog();
  const missing = cat.filter((p) => !prodById(p.id));
  const fill = cat.filter((p) => { const x = prodById(p.id); return x && (!x.imagem || !x.descricao || !x.icon || x.icon === "🍯"); });
  if (!missing.length && !fill.length) return toast("Nada para importar", "O catálogo do site já está todo no painel.", "ok");
  if (!(await confirmBox("Importar produtos do site?", `<b>${missing.length}</b> produto(s) novos vão entrar no banco com preço, foto e descrição do site${fill.length ? `, e <b>${fill.length}</b> que já existem ganham a foto/descrição que faltava (preço e estoque deles não mudam)` : ""}.<br><br><small class="dim">O estoque dos novos vem do valor padrão que estava no código do site (15, 20, 50…). Confira e ajuste na aba Estoque.</small>`, { ok: "Importar" }))) return;
  loader(true, "Importando catálogo do site…");
  const now = new Date().toISOString();
  const img = (id) => `${PANEL_URL}/produtos/${id}.webp`;
  const rows = missing.map((p) => ({ id: p.id, nome: p.name, categoria: p.category, label: p.label, custo: n(p.cost), preco: n(p.price), estoque: Math.max(0, Math.round(n(p.stock))), minimo: p.minStock == null ? 3 : Math.round(n(p.minStock)), imagem: img(p.id), icon: p.icon || "🍯", descricao: p.description || "", in_stock: n(p.stock) > 0, updated_at: now }));
  let erro = null;
  for (let i = 0; i < rows.length && !erro; i += 25) { const { error } = await sb.from("produtos").insert(rows.slice(i, i + 25)); erro = error; }
  if (!erro) {
    for (const p of fill) {
      const x = prodById(p.id), upd = { updated_at: now };
      if (!x.imagem) upd.imagem = img(p.id);
      if (!x.descricao && p.description) upd.descricao = p.description;
      if ((!x.icon || x.icon === "🍯") && p.icon) upd.icon = p.icon;
      if ((!x.label || x.label === x.categoria) && p.label) upd.label = p.label;
      await sb.from("produtos").update(upd).eq("id", p.id);
    }
    const movs = rows.filter((r) => r.estoque > 0).map((r) => ({ produto_id: r.id, produto_nome: r.nome, tipo: "entrada", quantidade: r.estoque, estoque_apos: r.estoque, custo_unit: r.custo, motivo: "Estoque inicial (importado do site)" }));
    if (movs.length && S.schema.estoque_movimentos === "ok") await sb.from("estoque_movimentos").insert(movs);
  }
  loader(false);
  if (erro) return toast("Erro ao importar", errMsg(erro), "err", 8000);
  toast("Catálogo importado! 🔥", `${rows.length} novo(s), ${fill.length} completado(s). Confira o estoque e cadastre os custos.`, "ok", 9000);
  reload("produtos", "estoque_movimentos");
}
async function uploadPhoto(file, id) {
  const blob = await new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const max = 1000, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => resolve(b || file), "image/jpeg", 0.86);
    };
    img.onerror = () => resolve(file);
    img.src = URL.createObjectURL(file);
  });
  const path = `${slug(id)}/${Date.now()}.jpg`;
  const { error } = await sb.storage.from("produtos").upload(path, blob, { contentType: "image/jpeg", upsert: true, cacheControl: "31536000" });
  if (error) throw error;
  return sb.storage.from("produtos").getPublicUrl(path).data.publicUrl;
}
async function delProduct(id) {
  const p = prodById(id); if (!p) return;
  if (!(await confirmBox("Excluir produto?", `<b>${esc(p.nome)}</b> sai do banco e do painel. O histórico de vendas continua.<br><br><small class="dim">Obs.: o site tem uma lista fixa de produtos no código; se este item estiver nela, ele continua aparecendo lá até você tirar do código do site.</small>`, { ok: "Excluir", danger: true }))) return;
  const { error } = await sb.from("produtos").delete().eq("id", id);
  if (error) return toast("Erro ao excluir", errMsg(error), "err");
  toast("Produto excluído", p.nome, "ok");
  reload("produtos");
}

/* =================================================================== ESTOQUE */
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
  const movs = S.estMovs.filter((m) => S.est.movTipo === "todos" || m.tipo === S.est.movTipo);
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
      ${low.length ? Object.entries(byForn).map(([fid, items]) => { const f = fornById(fid); const msg = `Salve${f?.contato ? ", " + f.contato : ""}! Aqui é da Papato Tabacaria. Quero repor:\n\n${items.map((p) => `• ${sugestao(p)}x ${p.nome}`).join("\n")}\n\nConsegue me passar valor e prazo?`;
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
  </div>
  <div class="card mt">
    <div class="card-head"><div class="card-title"><span class="ic">${icon("clock")}</span>Histórico de movimentações</div>
      <div class="chips">${[["todos", "Todos"], ["entrada", "Entradas"], ["venda", "Vendas"], ["pedido_site", "Site"], ["perda", "Perdas"], ["ajuste", "Ajustes"], ["devolucao", "Devoluções"]].map(([k, l]) => `<button class="chip ${S.est.movTipo === k ? "on" : ""}" data-act="estMovTipo" data-t="${k}">${l}</button>`).join("")}</div></div>
    ${S.schema.estoque_movimentos !== "ok" ? emptyState("Instale o sql/01_estrutura.sql para guardar o histórico", "database") : `<div class="table-wrap"><table class="tbl"><thead><tr><th>Quando</th><th>Produto</th><th>Tipo</th><th class="num">Qtd</th><th class="num">Ficou</th><th class="num">Custo un.</th><th>Motivo</th></tr></thead><tbody>
    ${movs.slice(0, 150).map((m) => `<tr><td class="muted">${fDateTime(m.criado_em)}</td><td class="strong">${esc(m.produto_nome || m.produto_id)}</td><td><span class="pill ${m.quantidade > 0 ? "green" : "red"}">${esc(movLabel(m.tipo))}</span></td><td class="num strong ${m.quantidade > 0 ? "pos" : "neg"}">${m.quantidade > 0 ? "+" : ""}${m.quantidade}</td><td class="num">${m.estoque_apos ?? "—"}</td><td class="num muted">${m.custo_unit ? brl(m.custo_unit) : "—"}</td><td class="muted">${esc(m.motivo || "")}${m.compra_id ? ` <a href="#" data-act="openOrder" data-id="${m.compra_id}">${shortId(m.compra_id)}</a>` : ""}</td></tr>`).join("") || `<tr><td colspan="7">${emptyState("Nada por aqui")}</td></tr>`}
    </tbody></table></div>`}
  </div>`;
  const qi = $("#estQ", el);
  qi.addEventListener("input", debounce(() => { S.est.q = qi.value; RENDER.estoque(el); const x = $("#estQ", el); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }, 250));
  countUp(el);
};
const sugestao = (p) => Math.max(p.minimo * 2 - p.estoque, p.minimo, 1);
function stockMove(id, tipo = "entrada") {
  const p = prodById(id); if (!p) return;
  openModal({
    title: "Movimentar estoque", size: "small",
    body: `<div class="prod-cell mb">${thumb(p)}<div><b>${esc(p.nome)}</b><div class="dim">Atual: <b class="honey-t">${p.estoque}</b> un • mínimo ${p.minimo}</div></div></div>
      <div class="seg mb" id="smSeg">${[["entrada", "Entrada"], ["perda", "Perda/avaria"], ["ajuste", "Ajuste (contagem)"]].map(([k, l]) => `<button data-t="${k}" class="${tipo === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <div class="field"><label id="smQtdL">Quantidade</label><input class="input" id="smQtd" type="number" min="0" step="1" autofocus></div>
      <div id="smEntrada">
        <div class="field mt"><label>Custo unitário (R$)</label><input class="input" id="smCusto" type="number" step="0.01" min="0" value="${p.custo || ""}"></div>
        <div class="field mt"><label>Fornecedor</label><select class="input" id="smForn"><option value="">—</option>${S.fornecedores.map((f) => `<option value="${f.id}" ${p.fornecedor_id === f.id ? "selected" : ""}>${esc(f.nome)}</option>`).join("")}</select></div>
        <label class="switch mt"><input type="checkbox" id="smDesp" checked><i></i>Lançar como despesa no financeiro</label>
      </div>
      <div class="field mt"><label>Motivo / nota</label><input class="input" id="smMot" placeholder="ex: NF 1234, quebrou, contagem do mês"></div>
      <div class="troco mt" id="smPrev"></div>`,
    foot: `<button class="btn btn-ghost" data-act="closeModal">Cancelar</button><button class="btn btn-primary" id="smOk">${icon("check")} Confirmar</button>`,
    onOpen: (m) => {
      const cur = () => $("#smSeg .on", m).dataset.t;
      const upd = () => {
        const t = cur(), q = Math.max(0, Math.round(n($("#smQtd", m).value)));
        $("#smEntrada", m).style.display = t === "entrada" ? "" : "none";
        $("#smQtdL", m).textContent = t === "ajuste" ? "Quantidade contada na prateleira" : "Quantidade";
        const novo = t === "entrada" ? p.estoque + q : t === "perda" ? Math.max(0, p.estoque - q) : q;
        $("#smPrev", m).innerHTML = `<span>Estoque vai ficar</span><b>${p.estoque} → ${novo}</b>`;
      };
      $$("#smSeg button", m).forEach((b) => b.onclick = () => { $$("#smSeg button", m).forEach((x) => x.classList.toggle("on", x === b)); upd(); });
      $("#smQtd", m).addEventListener("input", upd); upd();
      $("#smOk", m).onclick = async () => {
        const t = cur(), q = Math.round(n($("#smQtd", m).value));
        if (q < 0 || (t !== "ajuste" && q <= 0)) return toast("Informe a quantidade", "", "err");
        const { error } = await sb.rpc("movimentar_estoque", {
          p_produto_id: p.id, p_tipo: t, p_quantidade: q,
          p_custo_unit: t === "entrada" ? (n($("#smCusto", m).value) || null) : null,
          p_fornecedor_id: t === "entrada" ? ($("#smForn", m).value || null) : null,
          p_motivo: $("#smMot", m).value.trim() || null,
          p_gerar_despesa: t === "entrada" && $("#smDesp", m).checked
        });
        if (error) return toast("Erro ao movimentar", errMsg(error), "err", 7000);
        closeModal(); toast("Estoque atualizado", `${p.nome}: ${movLabel(t)}`, "ok");
        reload("produtos", "estoque_movimentos", "lancamentos");
      };
    }
  });
}

/* =================================================================== FINANCEIRO */
RENDER.financeiro = (el) => {
  if (S.schema.lancamentos !== "ok") { el.innerHTML = `<div class="card">${emptyState("O Financeiro precisa do arquivo <b>sql/01_estrutura.sql</b> instalado no Supabase.", "database")}</div>`; return; }
  const r = periodRange(S.fin.periodo);
  const vendas = salesBetween(r.from, r.to), st = statsOf(vendas);
  const desp = despesasBetween(r.from, r.to), entr = entradasBetween(r.from, r.to);
  const totDesp = sum(desp, (l) => l.valor), totEntr = sum(entr, (l) => l.valor);
  const aPagar = S.lancamentos.filter((l) => l.tipo === "saida" && !l.pago);
  const vencidas = aPagar.filter((l) => l.vencimento && parseDateOnly(l.vencimento) < startOfDay(new Date()));
  const resultado = st.receita + totEntr - st.custo - st.taxas - totDesp;
  const porCat = Object.entries(groupBy(desp, (l) => l.categoria || "Outros")).map(([k, v]) => ({ label: k, v: sum(v, (l) => l.valor) })).sort((a, b) => b.v - a.v);
  const tf = S.fin.tipo;
  const list = S.lancamentos.filter((l) => tf === "apagar" ? (l.tipo === "saida" && !l.pago) : (inRange(parseDateOnly(l.data), r.from, r.to) && (tf === "todos" || l.tipo === tf)));
  el.innerHTML = `
  <div class="toolbar">
    <div class="seg">${[["mes", "Este mês"], ["mesant", "Mês passado"], ["30d", "30 dias"], ["ano", "Ano"]].map(([k, l]) => `<button data-act="finPeriodo" data-p="${k}" class="${S.fin.periodo === k ? "on" : ""}">${l}</button>`).join("")}</div>
    <span class="grow"></span>
    <button class="btn" data-act="exportFin">${icon("download")} CSV</button>
    <button class="btn btn-green" data-act="newLanc" data-t="entrada">${icon("plus")} Entrada</button>
    <button class="btn btn-primary" data-act="newLanc" data-t="saida">${icon("plus")} Despesa</button>
  </div>
  <div class="grid g-kpi">
    ${kpi({ label: "Receita de vendas", value: st.receita, ic: "flame", foot: `${st.n} vendas ${r.label}`, color: "rgba(61,220,132,.2)" })}
    ${kpi({ label: "Outras entradas", value: totEntr, ic: "in" })}
    ${kpi({ label: "Despesas pagas", value: totDesp, ic: "out", color: "rgba(255,92,97,.2)" })}
    ${kpi({ label: "A pagar", value: sum(aPagar, (l) => l.valor), ic: "calendar", foot: vencidas.length ? `⚠ ${vencidas.length} vencida(s)` : `${aPagar.length} conta(s) em aberto`, color: "rgba(255,180,0,.22)" })}
    ${kpi({ label: "Resultado", value: resultado, ic: "financeiro", foot: r.label, color: resultado < 0 ? "rgba(255,92,97,.25)" : "rgba(61,220,132,.2)" })}
  </div>
  <div class="grid g-2 mt">
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("relatorios")}</span>DRE simplificado <small>${esc(r.label)}</small></div></div>
      <div class="dre">
        <div><span>Receita bruta de vendas</span><b>${brl(st.receita)}</b></div>
        <div class="sub"><span>(−) Custo das mercadorias vendidas</span><b class="neg">${brl(st.custo)}</b></div>
        <div class="total"><span>= Lucro bruto</span><b>${brl(st.lucroBruto)} <small class="dim">${st.receita ? pct((st.lucroBruto / st.receita) * 100) : ""}</small></b></div>
        <div class="sub"><span>(−) Taxas de maquininha/PIX</span><b class="neg">${brl(st.taxas)}</b></div>
        <div class="sub"><span>(−) Despesas operacionais</span><b class="neg">${brl(totDesp)}</b></div>
        <div class="sub"><span>(+) Outras entradas</span><b class="pos">${brl(totEntr)}</b></div>
        <div class="total"><span>= Resultado do período</span><b class="${resultado < 0 ? "neg" : "pos"}">${brl(resultado)}</b></div>
      </div>
      ${st.semCusto ? `<p class="hint mt">⚠ ${st.semCusto} venda(s) sem custo registrado — o CMV está subestimado. Cadastre o custo dos produtos.</p>` : ""}
    </div>
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("percent")}</span>Despesas por categoria</div></div>
      ${donut(porCat, { center: brlShort(totDesp), sub: "DESPESAS" })}
    </div>
  </div>
  <div class="card mt">
    <div class="card-head"><div class="card-title"><span class="ic">${icon("list")}</span>Lançamentos</div>
      <div class="chips">${[["todos", "Todos"], ["entrada", "Entradas"], ["saida", "Saídas"], ["apagar", `A pagar (${aPagar.length})`]].map(([k, l]) => `<button class="chip ${tf === k ? "on" : ""}" data-act="finTipo" data-t="${k}">${l}</button>`).join("")}</div></div>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Vencimento</th><th>Situação</th><th class="num">Valor</th><th></th></tr></thead><tbody>
    ${list.map((l) => { const venc = l.vencimento && !l.pago && parseDateOnly(l.vencimento) < startOfDay(new Date()); return `<tr>
      <td class="muted">${fDate(parseDateOnly(l.data))}</td><td class="strong">${esc(l.descricao)}${l.fornecedor_id ? `<div class="dim" style="font-size:.75rem">${esc(fornById(l.fornecedor_id)?.nome || "")}</div>` : ""}</td>
      <td>${esc(l.categoria || "—")}</td><td class="${venc ? "neg" : "muted"}">${l.vencimento ? fDate(parseDateOnly(l.vencimento)) : "—"}</td>
      <td>${l.pago ? '<span class="pill green">Pago</span>' : venc ? '<span class="pill red">Vencida</span>' : '<span class="pill amber">A pagar</span>'}</td>
      <td class="num strong ${l.tipo === "entrada" ? "pos" : "neg"}">${l.tipo === "entrada" ? "+" : "−"} ${brl(l.valor)}</td>
      <td><div class="actions">${!l.pago ? `<button class="btn btn-xs btn-green" data-act="payLanc" data-id="${l.id}">${icon("check")} pagar</button>` : ""}<button class="btn btn-xs" data-act="editLanc" data-id="${l.id}">${icon("edit")}</button><button class="btn btn-xs btn-danger" data-act="delLanc" data-id="${l.id}">${icon("trash")}</button></div></td></tr>`; }).join("") || `<tr><td colspan="7">${emptyState("Nenhum lançamento no período")}</td></tr>`}
    </tbody></table></div>
  </div>`;
  countUp(el);
};
function lancForm(l = null, tipo = "saida") {
  const isNew = !l;
  l = l || { tipo, categoria: tipo === "saida" ? "Outros" : "Outros", descricao: "", valor: "", data: ymd(new Date()), vencimento: "", pago: true, forma_pagamento: "", fornecedor_id: null };
  const catsL = l.tipo === "saida" ? DESP_CATS : ENTR_CATS;
  openModal({
    title: isNew ? (l.tipo === "saida" ? "Nova despesa" : "Nova entrada") : "Editar lançamento",
    body: `<div class="form-grid">
      <div class="field full"><label>Descrição *</label><input class="input" id="lDesc" value="${esc(l.descricao)}" placeholder="${l.tipo === "saida" ? "ex: Aluguel dezembro" : "ex: Aporte do sócio"}" autofocus></div>
      <div class="field"><label>Valor (R$) *</label><input class="input" id="lVal" type="number" step="0.01" min="0" value="${esc(l.valor)}"></div>
      <div class="field"><label>Categoria</label><select class="input" id="lCat">${catsL.map((c) => `<option ${l.categoria === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
      <div class="field"><label>Data</label><input class="input" id="lData" type="date" value="${esc(String(l.data).slice(0, 10))}"></div>
      <div class="field"><label>Vencimento</label><input class="input" id="lVenc" type="date" value="${esc(l.vencimento ? String(l.vencimento).slice(0, 10) : "")}"></div>
      <div class="field"><label>Forma de pagamento</label><select class="input" id="lForma"><option value="">—</option>${PAYMENTS.map((p) => `<option ${l.forma_pagamento === p.k ? "selected" : ""}>${p.k}</option>`).join("")}<option ${l.forma_pagamento === "Boleto" ? "selected" : ""}>Boleto</option><option ${l.forma_pagamento === "Transferência" ? "selected" : ""}>Transferência</option></select></div>
      <div class="field"><label>Fornecedor</label><select class="input" id="lForn"><option value="">—</option>${S.fornecedores.map((f) => `<option value="${f.id}" ${l.fornecedor_id === f.id ? "selected" : ""}>${esc(f.nome)}</option>`).join("")}</select></div>
      <div class="field full"><label class="switch"><input type="checkbox" id="lPago" ${l.pago ? "checked" : ""}><i></i>${l.tipo === "saida" ? "Já está pago" : "Já recebido"}</label><span class="hint">Desmarque para virar “conta a pagar” com alerta no vencimento.</span></div>
    </div>`,
    foot: `<button class="btn btn-ghost" data-act="closeModal">Cancelar</button><button class="btn btn-primary" id="lSave">${icon("check")} Salvar</button>`,
    onOpen: (m) => {
      $("#lSave", m).onclick = async () => {
        const row = { tipo: l.tipo, descricao: $("#lDesc", m).value.trim(), valor: n($("#lVal", m).value), categoria: $("#lCat", m).value, data: $("#lData", m).value || ymd(new Date()), vencimento: $("#lVenc", m).value || null, pago: $("#lPago", m).checked, forma_pagamento: $("#lForma", m).value || null, fornecedor_id: $("#lForn", m).value || null };
        if (!row.descricao || row.valor <= 0) return toast("Preencha descrição e valor", "", "err");
        const { error } = isNew ? await sb.from("lancamentos").insert(row) : await sb.from("lancamentos").update(row).eq("id", l.id);
        if (error) return toast("Erro ao salvar", errMsg(error), "err");
        closeModal(); toast("Lançamento salvo", `${row.descricao} • ${brl(row.valor)}`, "ok"); reload("lancamentos");
      };
    }
  });
}

/* =================================================================== CLIENTES */
function segmento(cli, st) {
  if (!st.pedidos) return { k: "lead", label: "Sem compra", color: "gray" };
  const dias = st.last ? (Date.now() - st.last) / DAY : 999;
  if (dias > 45) return { k: "sumido", label: "Sumido", color: "red" };
  if (st.gasto >= S.__vipCut && st.gasto > 0 && st.pedidos >= 2) return { k: "vip", label: "VIP", color: "amber" };
  if (st.pedidos >= 2) return { k: "fiel", label: "Recorrente", color: "green" };
  return { k: "novo", label: "Novo", color: "blue" };
}
RENDER.clientes = (el) => {
  const rows = S.clientes.map((c) => ({ c, st: clienteStats(c) }));
  const gastos = rows.map((r) => r.st.gasto).filter((g) => g > 0).sort((a, b) => b - a);
  S.__vipCut = gastos.length ? gastos[Math.max(0, Math.ceil(gastos.length * 0.2) - 1)] : Infinity;
  rows.forEach((r) => (r.seg = segmento(r.c, r.st)));
  const q = norm(S.cli.q);
  const list = rows.filter((r) => (S.cli.seg === "todos" || r.seg.k === S.cli.seg) && (!q || norm(r.c.nome + " " + r.c.whatsapp + " " + r.c.instagram + " " + r.c.tags).includes(q))).sort((a, b) => b.st.gasto - a.st.gasto || (b.st.last || 0) - (a.st.last || 0));
  const segs = groupBy(rows, (r) => r.seg.k);
  const mesIni = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  el.innerHTML = `
  <div class="grid g-kpi mb">
    ${kpi({ label: "Clientes", value: rows.length, fmt: "int", ic: "clientes", foot: `${rows.filter((r) => new Date(r.c.criado_em) >= mesIni).length} novos este mês` })}
    ${kpi({ label: "Recorrentes", value: rows.filter((r) => r.st.pedidos >= 2).length, fmt: "int", ic: "star", foot: rows.length ? pct((rows.filter((r) => r.st.pedidos >= 2).length / rows.length) * 100) + " da base" : "", color: "rgba(61,220,132,.2)" })}
    ${kpi({ label: "Sumidos (+45 dias)", value: (segs.sumido || []).length, fmt: "int", ic: "clock", foot: "hora de chamar no zap", color: "rgba(255,92,97,.2)" })}
    ${kpi({ label: "Gasto médio por cliente", value: gastos.length ? sum(gastos, (g) => g) / gastos.length : 0, ic: "tag" })}
  </div>
  <div class="card">
    <div class="toolbar">
      <div class="input-wrap grow">${icon("search")}<input class="input" id="cliQ" value="${esc(S.cli.q)}" placeholder="Buscar nome, WhatsApp, @instagram, tag…"></div>
      <button class="btn" data-act="exportClientes">${icon("download")} CSV</button>
      <button class="btn btn-primary" data-act="newCliente">${icon("plus")} Novo cliente</button>
    </div>
    <div class="chips mb">${[["todos", "Todos", rows.length], ["vip", "VIP", (segs.vip || []).length], ["fiel", "Recorrentes", (segs.fiel || []).length], ["novo", "Novos", (segs.novo || []).length], ["sumido", "Sumidos", (segs.sumido || []).length], ["lead", "Sem compra", (segs.lead || []).length]].map(([k, l, c]) => `<button class="chip ${S.cli.seg === k ? "on" : ""}" data-act="cliSeg" data-s="${k}">${l}<b>${c}</b></button>`).join("")}</div>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>WhatsApp</th><th>Segmento</th><th class="num">Pedidos</th><th class="num">Total gasto</th><th>Última compra</th><th></th></tr></thead><tbody>
    ${list.map(({ c, st, seg }) => `<tr class="click" data-act="openCliente" data-id="${c.id}">
      <td><div class="prod-cell"><div class="avatar" style="width:34px;height:34px;font-size:.8rem">${esc(initials(c.nome))}</div><div><b>${esc(c.nome)}</b>${c.instagram ? `<div class="dim" style="font-size:.75rem">${esc(c.instagram)}</div>` : ""}</div></div></td>
      <td>${c.whatsapp ? esc(fmtPhone(c.whatsapp)) : '<span class="dim">—</span>'}</td><td><span class="pill ${seg.color}">${seg.label}</span></td>
      <td class="num">${st.pedidos}</td><td class="num strong">${brl(st.gasto)}</td><td class="muted">${st.last ? relTime(st.last) : "—"}</td>
      <td><div class="actions">${c.whatsapp ? `<a class="btn btn-xs btn-green" target="_blank" rel="noopener" href="${waLink(c.whatsapp, `Salve, ${c.nome.split(" ")[0]}! 🍯 Aqui é da Papato Tabacaria.`)}" onclick="event.stopPropagation()">${icon("zap")}</a>` : ""}<button class="btn btn-xs" data-act="editCliente" data-id="${c.id}">${icon("edit")}</button></div></td></tr>`).join("") || `<tr><td colspan="7">${emptyState("Nenhum cliente")}</td></tr>`}
    </tbody></table></div>
  </div>`;
  const qi = $("#cliQ", el);
  qi.addEventListener("input", debounce(() => { S.cli.q = qi.value; RENDER.clientes(el); const x = $("#cliQ", el); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }, 250));
  countUp(el);
};
function openCliente(id) {
  const c = cliById(id); if (!c) return;
  const st = clienteStats(c);
  const favs = productRanking(st.list.filter((x) => x.status !== "cancelado")).slice(0, 4);
  openDrawer(`
    <div class="modal-head"><div class="avatar">${esc(initials(c.nome))}</div><h3>${esc(c.nome)}</h3><button class="icon-btn" data-act="closeDrawer">${icon("x")}</button></div>
    <div class="modal-body">
      <div class="grid g-2" style="gap:10px">
        <div class="card" style="padding:12px"><div class="kpi-label">Total gasto</div><div class="kpi-value" style="font-size:1.4rem">${brl(st.gasto)}</div></div>
        <div class="card" style="padding:12px"><div class="kpi-label">Pedidos</div><div class="kpi-value" style="font-size:1.4rem">${st.pedidos}</div></div>
        <div class="card" style="padding:12px"><div class="kpi-label">Ticket médio</div><div class="kpi-value" style="font-size:1.4rem">${brl(st.ticket)}</div></div>
        <div class="card" style="padding:12px"><div class="kpi-label">Última compra</div><div class="kpi-value" style="font-size:1.1rem">${st.last ? relTime(st.last) : "—"}</div></div>
      </div>
      <dl class="kv mt">
        ${c.whatsapp ? `<dt>WhatsApp</dt><dd><a target="_blank" rel="noopener" href="${waLink(c.whatsapp)}">${esc(fmtPhone(c.whatsapp))}</a></dd>` : ""}
        ${c.instagram ? `<dt>Instagram</dt><dd>${esc(c.instagram)}</dd>` : ""}
        ${c.email ? `<dt>E-mail</dt><dd>${esc(c.email)}</dd>` : ""}
        ${c.aniversario ? `<dt>Aniversário</dt><dd>${parseDateOnly(c.aniversario).toLocaleDateString("pt-BR", { day: "2-digit", month: "long" })}</dd>` : ""}
        ${c.endereco ? `<dt>Endereço</dt><dd>${esc(c.endereco)}</dd>` : ""}
        <dt>Cliente desde</dt><dd>${fDate(c.criado_em)}</dd>
      </dl>
      ${c.preferencias || c.tags ? `<div class="alert info mt"><div class="a-ic">${icon("star")}</div><div><b>Preferências</b><p>${esc([c.preferencias, c.tags].filter(Boolean).join(" • "))}</p></div></div>` : ""}
      ${favs.length ? `<div class="card-title mt" style="margin-bottom:6px">Mais compra</div>${hbars(favs.map((p) => ({ label: p.nome, sub: `${p.qtd} un`, v: p.receita })))}` : ""}
      <div class="card-title mt" style="margin-bottom:6px">Histórico</div>
      <table class="tbl"><tbody>${st.list.map((x) => `<tr class="click" data-act="openOrder" data-id="${x.id}"><td>${shortId(x.id)}</td><td class="muted">${fDate(x.dt)}</td><td>${statusPill(x.status)}</td><td class="num strong">${brl(x.total)}</td></tr>`).join("") || `<tr><td>${emptyState("Sem pedidos")}</td></tr>`}</tbody></table>
    </div>
    <div class="modal-foot"><button class="btn btn-danger left" data-act="delCliente" data-id="${c.id}">${icon("trash")}</button><button class="btn" data-act="editCliente" data-id="${c.id}">${icon("edit")} Editar</button>${c.whatsapp ? `<a class="btn btn-green" target="_blank" rel="noopener" href="${waLink(c.whatsapp, `Salve, ${c.nome.split(" ")[0]}! 🍯 Chegou novidade na Papato e lembrei de você. Dá uma olhada: ${SITE_URL}`)}">${icon("zap")} Mandar novidade</a>` : ""}</div>`);
  setTimeout(() => animateBars($("#drawer")), 300);
}
function clienteForm(c = null) {
  const isNew = !c;
  c = c || { nome: "", whatsapp: "", instagram: "", email: "", aniversario: "", endereco: "", preferencias: "", tags: "" };
  openModal({
    title: isNew ? "Novo cliente" : "Editar cliente",
    body: `<div class="form-grid">
      <div class="field full"><label>Nome *</label><input class="input" id="cNome" value="${esc(c.nome)}" autofocus></div>
      <div class="field"><label>WhatsApp</label><input class="input" id="cZap" value="${esc(fmtPhone(c.whatsapp))}" placeholder="(71) 99999-9999" inputmode="tel"></div>
      <div class="field"><label>Instagram</label><input class="input" id="cInsta" value="${esc(c.instagram || "")}" placeholder="@usuario"></div>
      <div class="field"><label>E-mail</label><input class="input" id="cEmail" type="email" value="${esc(c.email || "")}"></div>
      <div class="field"><label>Aniversário</label><input class="input" id="cNiver" type="date" value="${esc(c.aniversario || "")}"></div>
      <div class="field full"><label>Endereço (entrega)</label><input class="input" id="cEnd" value="${esc(c.endereco || "")}"></div>
      <div class="field full"><label>Preferências</label><input class="input" id="cPref" value="${esc(c.preferencias || "")}" placeholder="ex: seda king size, piteira de vidro"></div>
      <div class="field full"><label>Tags</label><input class="input" id="cTags" value="${esc(c.tags || "")}" placeholder="ex: atacado, indicação, evento"></div>
    </div>`,
    foot: `<button class="btn btn-ghost" data-act="closeModal">Cancelar</button><button class="btn btn-primary" id="cSave">${icon("check")} Salvar</button>`,
    onOpen: (m) => {
      $("#cSave", m).onclick = async () => {
        let zap = digits($("#cZap", m).value); if (zap.length > 11 && zap.startsWith("55")) zap = zap.slice(2);
        const row = { nome: $("#cNome", m).value.trim(), whatsapp: zap || null, instagram: $("#cInsta", m).value.trim() || null, email: $("#cEmail", m).value.trim() || null, aniversario: $("#cNiver", m).value || null, endereco: $("#cEnd", m).value.trim() || null, preferencias: $("#cPref", m).value.trim() || null, tags: $("#cTags", m).value.trim() || null };
        if (!row.nome) return toast("Informe o nome", "", "err");
        if (isNew && zap && S.clientes.some((x) => digits(x.whatsapp) === zap)) return toast("Já existe cliente com esse WhatsApp", "", "err");
        const { error } = isNew ? await sb.from("clientes").insert(row) : await sb.from("clientes").update(row).eq("id", c.id);
        if (error) return toast("Erro ao salvar", errMsg(error), "err");
        closeModal(); closeDrawer(); toast("Cliente salvo", row.nome, "ok"); reload("clientes");
      };
    }
  });
}

/* =================================================================== FORNECEDORES */
RENDER.fornecedores = (el) => {
  if (S.schema.fornecedores !== "ok") { el.innerHTML = `<div class="card">${emptyState("Fornecedores precisa do arquivo <b>sql/01_estrutura.sql</b> instalado no Supabase.", "database")}</div>`; return; }
  el.innerHTML = `
  <div class="toolbar"><span class="grow muted">${S.fornecedores.length} fornecedor(es) cadastrado(s)</span><button class="btn btn-primary" data-act="newForn">${icon("plus")} Novo fornecedor</button></div>
  <div class="sup-grid">${S.fornecedores.map((f) => {
    const prods = S.produtos.filter((p) => p.fornecedor_id === f.id);
    const comprado = sum(S.lancamentos.filter((l) => l.fornecedor_id === f.id && l.tipo === "saida"), (l) => l.valor);
    const lowF = prods.filter((p) => p.estoque <= p.minimo);
    return `<div class="card sup hover">
      <h4><span class="sup-av">${esc(initials(f.nome))}</span><span style="flex:1;min-width:0">${esc(f.nome)}<div class="dim" style="font-size:.78rem;font-weight:500">${esc(f.linha || "—")}</div></span></h4>
      ${f.contato ? `<div class="sline">${icon("user")}${esc(f.contato)}</div>` : ""}
      ${f.whatsapp ? `<div class="sline">${icon("phone")}${esc(fmtPhone(f.whatsapp))}</div>` : ""}
      ${f.email ? `<div class="sline">${icon("mail")}${esc(f.email)}</div>` : ""}
      ${f.prazo_entrega ? `<div class="sline">${icon("truck")}Entrega: ${esc(f.prazo_entrega)}</div>` : ""}
      <div class="sline">${icon("produtos")}${prods.length} produto(s) • comprado ${brl(comprado)}</div>
      ${lowF.length ? `<div class="sline honey-t">${icon("alert")}${lowF.length} item(ns) pra repor</div>` : ""}
      <div class="sfoot">${f.whatsapp ? `<a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="${waLink(f.whatsapp, `Salve${f.contato ? ", " + f.contato : ""}! Aqui é da Papato Tabacaria.`)}">${icon("zap")} WhatsApp</a>` : ""}<button class="btn btn-sm" data-act="editForn" data-id="${f.id}">${icon("edit")} Editar</button><button class="btn btn-sm btn-danger" data-act="delForn" data-id="${f.id}">${icon("trash")}</button></div>
    </div>`; }).join("") || `<div class="card">${emptyState("Cadastre seus fornecedores para pedir reposição em 1 clique", "truck")}</div>`}</div>`;
};
function fornForm(f = null) {
  const isNew = !f;
  f = f || { nome: "", linha: "", contato: "", whatsapp: "", email: "", cnpj: "", prazo_entrega: "", observacao: "" };
  openModal({
    title: isNew ? "Novo fornecedor" : "Editar fornecedor",
    body: `<div class="form-grid">
      <div class="field full"><label>Nome / empresa *</label><input class="input" id="fnNome" value="${esc(f.nome)}" autofocus></div>
      <div class="field"><label>Linha fornecida</label><input class="input" id="fnLinha" value="${esc(f.linha || "")}" placeholder="ex: sedas, bandejas"></div>
      <div class="field"><label>Contato (pessoa)</label><input class="input" id="fnCont" value="${esc(f.contato || "")}"></div>
      <div class="field"><label>WhatsApp</label><input class="input" id="fnZap" value="${esc(fmtPhone(f.whatsapp))}" inputmode="tel"></div>
      <div class="field"><label>E-mail</label><input class="input" id="fnEmail" value="${esc(f.email || "")}"></div>
      <div class="field"><label>CNPJ</label><input class="input" id="fnCnpj" value="${esc(f.cnpj || "")}"></div>
      <div class="field"><label>Prazo de entrega</label><input class="input" id="fnPrazo" value="${esc(f.prazo_entrega || "")}" placeholder="ex: 3 a 5 dias"></div>
      <div class="field full"><label>Observações</label><textarea class="input" id="fnObs" placeholder="pedido mínimo, condições, frete…">${esc(f.observacao || "")}</textarea></div>
    </div>`,
    foot: `<button class="btn btn-ghost" data-act="closeModal">Cancelar</button><button class="btn btn-primary" id="fnSave">${icon("check")} Salvar</button>`,
    onOpen: (m) => {
      $("#fnSave", m).onclick = async () => {
        const row = { nome: $("#fnNome", m).value.trim(), linha: $("#fnLinha", m).value.trim() || null, contato: $("#fnCont", m).value.trim() || null, whatsapp: digits($("#fnZap", m).value) || null, email: $("#fnEmail", m).value.trim() || null, cnpj: $("#fnCnpj", m).value.trim() || null, prazo_entrega: $("#fnPrazo", m).value.trim() || null, observacao: $("#fnObs", m).value.trim() || null };
        if (!row.nome) return toast("Informe o nome", "", "err");
        const { error } = isNew ? await sb.from("fornecedores").insert(row) : await sb.from("fornecedores").update(row).eq("id", f.id);
        if (error) return toast("Erro ao salvar", errMsg(error), "err");
        closeModal(); toast("Fornecedor salvo", row.nome, "ok"); reload("fornecedores");
      };
    }
  });
}

/* =================================================================== RELATÓRIOS */
RENDER.relatorios = (el) => {
  const from = parseDateOnly(S.rel.from) || addDays(new Date(), -30), to = addDays(parseDateOnly(S.rel.to) || new Date(), 1);
  const days = Math.max(1, Math.round((to - from) / DAY));
  const vendas = salesBetween(from, to), st = statsOf(vendas);
  const pFrom = addDays(from, -days), prevSt = statsOf(salesBetween(pFrom, from));
  const ser = [];
  for (let i = 0; i < days; i++) { const a = addDays(from, i), b = addDays(from, i + 1); ser.push({ label: a.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), tip: a.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "short" }), v: sum(salesBetween(a, b), (c) => c.total) }); }
  const rank = productRanking(vendas);
  const totRank = sum(rank, (p) => p.receita);
  let acc = 0; rank.forEach((p) => { acc += p.receita; p.abc = acc / (totRank || 1) <= 0.8 ? "A" : acc / (totRank || 1) <= 0.95 ? "B" : "C"; });
  const porCat = Object.entries(groupBy(rank, (p) => p.categoria)).map(([k, v]) => ({ label: catLabel(k), v: sum(v, (p) => p.receita), sub: `${sum(v, (p) => p.qtd)} un` })).sort((a, b) => b.v - a.v);
  const porPay = Object.entries(groupBy(vendas, (c) => c.forma_pagamento || "Não informado")).map(([k, v]) => ({ label: k, v: sum(v, (c) => c.total) })).sort((a, b) => b.v - a.v);
  const porOrig = Object.entries(groupBy(vendas, (c) => c.origem)).map(([k, v]) => ({ label: ORIGENS[k]?.label || k, v: sum(v, (c) => c.total) }));
  const wd = Array(7).fill(0); vendas.forEach((c) => (wd[c.dt.getDay()] += c.total));
  const hr = Array(24).fill(0); vendas.forEach((c) => (hr[c.dt.getHours()] += c.total));
  const semItens = vendas.filter((c) => !c.itens.length);
  const canc = S.compras.filter((c) => c.status === "cancelado" && inRange(c.dt, from, to));
  const wdNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const maxWd = Math.max(...wd, 1), maxHr = Math.max(...hr, 1);
  el.innerHTML = `
  <div class="card mb no-print">
    <div class="toolbar" style="margin:0">
      <div class="field"><label>De</label><input class="input input-sm" type="date" id="relFrom" value="${esc(S.rel.from)}"></div>
      <div class="field"><label>Até</label><input class="input input-sm" type="date" id="relTo" value="${esc(S.rel.to)}"></div>
      <div class="field"><label>Atalhos</label><div class="seg">${[["hoje", "Hoje"], ["7", "7d"], ["30", "30d"], ["mes", "Mês"], ["mesant", "Mês ant."], ["ano", "Ano"]].map(([k, l]) => `<button data-act="relPreset" data-p="${k}">${l}</button>`).join("")}</div></div>
      <span class="grow"></span>
      <button class="btn" data-act="exportRelProd">${icon("download")} Produtos CSV</button>
      <button class="btn" data-act="exportPedidos" data-rel="1">${icon("download")} Vendas CSV</button>
      <button class="btn" onclick="window.print()">${icon("print")} Imprimir</button>
    </div>
  </div>
  <div class="grid g-kpi six">
    ${kpi({ label: "Faturamento", value: st.receita, ic: "flame", delta: change(st.receita, prevSt.receita), foot: `vs ${days} dias antes` })}
    ${kpi({ label: "Lucro bruto", value: st.lucroBruto, ic: "up", delta: change(st.lucroBruto, prevSt.lucroBruto), foot: st.receita ? "margem " + pct((st.lucroBruto / st.receita) * 100) : "", color: "rgba(61,220,132,.2)" })}
    ${kpi({ label: "Vendas", value: st.n, fmt: "int", ic: "pedidos", delta: change(st.n, prevSt.n), foot: `${int(st.itens)} itens` })}
    ${kpi({ label: "Ticket médio", value: st.ticket, ic: "tag", delta: change(st.ticket, prevSt.ticket) })}
    ${kpi({ label: "Média por dia", value: st.receita / days, ic: "calendar", foot: `${days} dia(s)` })}
    ${kpi({ label: "Cancelamentos", value: sum(canc, (c) => c.total), ic: "x", foot: `${canc.length} pedido(s)`, color: "rgba(255,92,97,.2)" })}
  </div>
  <div class="card mt"><div class="card-head"><div class="card-title"><span class="ic">${icon("relatorios")}</span>Faturamento diário</div><span class="card-sub">${fDate(from)} a ${fDate(addDays(to, -1))}</span></div><div class="chart" id="relChart"></div></div>
  <div class="grid g-3 mt">
    <div class="card"><div class="card-head"><div class="card-title"><span class="ic">${icon("tag")}</span>Por categoria</div></div>${hbars(porCat)}</div>
    <div class="card"><div class="card-head"><div class="card-title"><span class="ic">${icon("card")}</span>Por pagamento</div></div>${donut(porPay, { center: brlShort(st.receita), sub: "TOTAL" })}</div>
    <div class="card"><div class="card-head"><div class="card-title"><span class="ic">${icon("globe")}</span>Site × Balcão</div></div>${donut(porOrig, { center: String(st.n), sub: "VENDAS" })}</div>
  </div>
  <div class="grid g-2 mt">
    <div class="card"><div class="card-head"><div class="card-title"><span class="ic">${icon("calendar")}</span>Por dia da semana</div></div>
      <div class="list">${wd.map((v, i) => `<div class="li"><div class="rank" style="width:42px">${wdNames[i]}</div><div class="li-main"><div class="bar-row" style="height:10px;margin:0"><i style="width:0" data-w="${(v / maxWd) * 100}%"></i></div></div><div class="li-end"><b>${brl(v)}</b></div></div>`).join("")}</div></div>
    <div class="card"><div class="card-head"><div class="card-title"><span class="ic">${icon("clock")}</span>Por horário</div><span class="card-sub">quando o reino mais vende</span></div>
      <div style="display:grid;grid-template-columns:repeat(12,1fr);gap:6px">${hr.map((v, h) => `<div title="${h}h: ${brl(v)}" style="text-align:center"><div style="height:64px;border-radius:8px;background:rgba(255,180,0,${0.05 + (v / maxHr) * 0.85});box-shadow:${v === maxHr && v > 0 ? "0 0 18px rgba(255,180,0,.7)" : "none"};border:1px solid var(--line)"></div><small class="dim">${h}h</small></div>`).join("")}</div></div>
  </div>
  <div class="card mt">
    <div class="card-head"><div class="card-title"><span class="ic">${icon("star")}</span>Desempenho por produto <small>curva ABC</small></div></div>
    ${semItens.length ? `<div class="alert info mb"><div class="a-ic">${icon("info")}</div><div><b>${semItens.length} venda(s) sem lista de itens (${brl(sum(semItens, (c) => c.total))})</b><p>São pedidos antigos do site, gravados antes da correção. Entram no faturamento, mas não no ranking abaixo.</p></div></div>` : ""}
    <div class="table-wrap"><table class="tbl"><thead><tr><th>#</th><th>Produto</th><th>Categoria</th><th class="num">Qtd</th><th class="num">Receita</th><th class="num">Custo</th><th class="num">Lucro</th><th class="num">Margem</th><th class="num">% receita</th><th>ABC</th></tr></thead><tbody>
    ${rank.map((p, i) => `<tr><td class="dim">${i + 1}</td><td class="strong">${esc(p.nome)}</td><td>${esc(catLabel(p.categoria))}</td><td class="num">${int(p.qtd)}</td><td class="num strong">${brl(p.receita)}</td><td class="num muted">${p.custo ? brl(p.custo) : "—"}</td><td class="num ${p.custo ? "pos" : "dim"}">${p.custo ? brl(p.receita - p.custo) : "—"}</td><td class="num">${p.custo ? pct(((p.receita - p.custo) / (p.receita || 1)) * 100) : "—"}</td><td class="num">${pct((p.receita / (totRank || 1)) * 100, 1)}</td><td><span class="pill nodot ${p.abc === "A" ? "amber" : p.abc === "B" ? "blue" : "gray"}">${p.abc}</span></td></tr>`).join("") || `<tr><td colspan="10">${emptyState("Sem vendas com itens no período")}</td></tr>`}
    </tbody></table></div>
  </div>`;
  areaChart($("#relChart", el), ser, { height: 230 });
  ["#relFrom", "#relTo"].forEach((s) => $(s, el).addEventListener("change", () => { S.rel.from = $("#relFrom", el).value; S.rel.to = $("#relTo", el).value; RENDER.relatorios(el); }));
  countUp(el); animateBars(el);
};

/* =================================================================== CONFIGURAÇÕES */
RENDER.config = (el) => {
  const c = S.cfg;
  const checks = [
    ["Tabela produtos", S.schema.produtos], ["Tabela compras (pedidos)", S.schema.compras], ["Tabela clientes", S.schema.clientes],
    ["Tabela fornecedores", S.schema.fornecedores], ["Tabela lancamentos", S.schema.lancamentos], ["Tabela caixa_sessoes", S.schema.caixa_sessoes],
    ["Tabela caixa_movimentos", S.schema.caixa_movimentos], ["Tabela estoque_movimentos", S.schema.estoque_movimentos], ["Tabela configuracoes", S.schema.configuracoes],
    ["Lista de admins (painel_admins)", S.schema.painel_admins], ["Função is_admin()", S.isAdmin === null ? "faltando" : "ok"], ["Tempo real (pedidos ao vivo)", S.live ? "ok" : "desligado"]
  ];
  el.innerHTML = `
  <div class="grid g-2">
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("crown")}</span>Loja & metas</div></div>
      <div class="form-grid">
        <div class="field full"><label>Nome da loja (aparece no cupom)</label><input class="input" id="cfgNome" value="${esc(c.loja_nome)}"></div>
        <div class="field"><label>WhatsApp da loja</label><input class="input" id="cfgZap" value="${esc(c.whatsapp_loja)}"></div>
        <div class="field"><label>Meta de faturamento mensal (R$)</label><input class="input" id="cfgMeta" type="number" step="100" value="${esc(c.meta_mensal)}"></div>
      </div>
      <div class="card-title mt" style="margin-bottom:8px">Taxas (descontadas no lucro líquido)</div>
      <div class="form-grid" style="grid-template-columns:repeat(3,1fr)">
        <div class="field"><label>Crédito %</label><input class="input" id="cfgCred" type="number" step="0.01" value="${esc(c.taxa_credito)}"></div>
        <div class="field"><label>Débito %</label><input class="input" id="cfgDeb" type="number" step="0.01" value="${esc(c.taxa_debito)}"></div>
        <div class="field"><label>PIX %</label><input class="input" id="cfgPix" type="number" step="0.01" value="${esc(c.taxa_pix)}"></div>
      </div>
      <button class="btn btn-primary mt" data-act="saveCfg">${icon("check")} Salvar configurações</button>
    </div>
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("flame")}</span>Aparência & avisos</div></div>
      <div class="field"><label>Efeito de fumaça</label><div class="seg">${[["alto", "Intenso"], ["leve", "Leve"], ["off", "Desligado"]].map(([k, l]) => `<button data-act="fx" data-l="${k}" class="${Smoke.level === k ? "on" : ""}">${l}</button>`).join("")}</div><span class="hint">Em celular mais fraco, use “Leve”.</span></div>
      <label class="switch mt"><input type="checkbox" id="cfgSound" ${lsGet("sound", true) ? "checked" : ""}><i></i>Som quando chegar pedido do site</label><br>
      <button class="btn btn-sm mt" data-act="notifPerm">${icon("bell")} Ativar notificação do navegador</button>
      <button class="btn btn-sm mt" data-act="testChime">${icon("bell")} Testar som</button>
      <div class="card-title mt" style="margin-bottom:8px">Minha conta</div>
      <p class="muted" style="font-size:.86rem">Usuário: <b class="honey-t">${esc(emailToUser(S.user?.email))}</b></p>
      <div class="chips mt"><button class="btn btn-sm" data-act="changePass">${icon("key")} Trocar senha</button><button class="btn btn-sm btn-danger" data-act="logout">${icon("logout")} Sair</button></div>
    </div>
  </div>
  <div class="grid g-2 mt">
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("shield")}</span>Quem acessa o painel</div></div>
      ${S.schema.painel_admins === "ok" ? `<div class="list">${S.admins.map((a) => `<div class="li"><div class="avatar" style="width:32px;height:32px;font-size:.75rem">${esc(initials(emailToUser(a.email)))}</div><div class="li-main"><b>${esc(emailToUser(a.email))}</b><span>${esc(a.nome || "")} • desde ${fDate(a.criado_em)}</span></div>${a.email !== S.user.email.toLowerCase() ? `<button class="btn btn-xs btn-danger" data-act="delAdmin" data-e="${esc(a.email)}">${icon("trash")}</button>` : '<span class="pill green">você</span>'}</div>`).join("")}</div>
      <div class="toolbar mt" style="margin-bottom:0"><input class="input grow" id="newAdmin" placeholder="nome de usuário (ex: atendente)" autocapitalize="none"><button class="btn" data-act="addAdmin">${icon("plus")} Autorizar</button></div>
      <p class="hint mt">Depois de autorizar, crie o login no Supabase → Authentication → Users → Add user → Create new user, com o e-mail <code>usuario@${LOGIN_DOMAIN}</code> e marcando “Auto Confirm User”. A pessoa entra só com o usuário e a senha.</p>` : emptyState("Instale o sql/01_estrutura.sql", "database")}
    </div>
    <div class="card">
      <div class="card-head"><div class="card-title"><span class="ic">${icon("database")}</span>Diagnóstico do Supabase</div><button class="btn btn-xs" data-act="refresh">${icon("refresh")} testar</button></div>
      <div class="diag">${checks.map(([l, s]) => `<div><span>${esc(l)}</span>${s === "ok" ? '<span class="pill green">OK</span>' : `<span class="pill red" title="${esc(s || "")}">${esc(s === "desligado" ? "desligado" : "faltando")}</span>`}</div>`).join("")}</div>
      <p class="hint mt">Projeto: <code>${esc(SB_URL.replace("https://", ""))}</code> • Última leitura: ${S.lastLoad ? fTime(S.lastLoad) : "—"}</p>
    </div>
  </div>
  <div class="card mt">
    <div class="card-head"><div class="card-title"><span class="ic">${icon("download")}</span>Backup</div></div>
    <p class="muted" style="font-size:.88rem">Baixa uma cópia de todas as tabelas em JSON. Guarde no Drive de vez em quando.</p>
    <div class="chips mt"><button class="btn btn-primary" data-act="backup">${icon("download")} Baixar backup completo</button><button class="btn" data-act="exportProdutos">${icon("download")} Produtos CSV</button><button class="btn" data-act="exportClientes">${icon("download")} Clientes CSV</button></div>
  </div>`;
  $("#cfgSound", el).addEventListener("change", (e) => lsSet("sound", e.target.checked));
};
async function saveCfg() {
  const rows = [
    ["loja_nome", $("#cfgNome").value.trim()], ["whatsapp_loja", digits($("#cfgZap").value)], ["meta_mensal", n($("#cfgMeta").value)],
    ["taxa_credito", n($("#cfgCred").value)], ["taxa_debito", n($("#cfgDeb").value)], ["taxa_pix", n($("#cfgPix").value)]
  ].map(([chave, valor]) => ({ chave, valor }));
  const { error } = await sb.from("configuracoes").upsert(rows, { onConflict: "chave" });
  if (error) return toast("Erro ao salvar", errMsg(error), "err");
  rows.forEach((r) => (S.cfg[r.chave] = r.valor));
  toast("Configurações salvas", "", "ok");
}
async function backup() {
  loader(true, "Gerando backup…");
  const out = { gerado_em: new Date().toISOString(), projeto: SB_URL };
  for (const t of Object.keys(TABLES)) { const { data } = await sb.from(t).select("*"); out[t] = data || []; }
  loader(false);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
  a.download = `papato-backup-${ymd(new Date())}.json`; a.click();
  toast("Backup baixado", "", "ok");
}

/* =================================================================== AÇÕES (delegação de cliques) */
const ACT = {
  go: (b) => go(b.dataset.view),
  back: () => goBack(),
  scrollCart: () => $("#pdvCart")?.scrollIntoView({ behavior: "smooth", block: "start" }),
  toggleSidebar: () => document.body.classList.toggle("sb-open"),
  closeSidebar: () => document.body.classList.remove("sb-open"),
  logout,
  refresh: async () => { await loadAll(true); toast("Dados atualizados", "", "ok", 2000); },
  closeModal, closeDrawer,
  palette: () => openPalette(),
  goPending: () => { S.ped.status = "pendente"; S.ped.periodo = "tudo"; go("pedidos"); },
  dashPeriod: (b) => { S.dashPeriod = b.dataset.p; lsSet("dashPeriod", S.dashPeriod); renderView(); },
  // PDV
  pdvCat: (b) => { S.pdv.cat = b.dataset.c; renderPdvGrid(); },
  addCart: (b) => addToCart(b.dataset.id),
  cartQty: (b) => { const it = S.cart.find((i) => i.id === b.dataset.id); if (!it) return; const p = prodById(it.id); const nq = it.qtd + n(b.dataset.d); if (nq > (p?.estoque ?? 0)) return toast("Sem estoque suficiente", "", "err"); it.qtd = nq; if (it.qtd <= 0) S.cart = S.cart.filter((i) => i !== it); renderPdvGrid(); renderCart(); },
  cartRemove: (b) => { S.cart = S.cart.filter((i) => i.id !== b.dataset.id); renderPdvGrid(); renderCart(); },
  clearCart: () => { S.cart = []; renderPdvGrid(); renderCart(); },
  pay: (b) => { S.pdv.pay = b.dataset.k; renderCart(); },
  descTipo: (b) => { S.pdv.descTipo = b.dataset.t; renderCart(); },
  finishSale,
  printReceipt: () => window.__lastReceipt && printHTML("Cupom", receiptHTML(window.__lastReceipt)),
  // Pedidos
  pedStatus: (b) => { S.ped.status = b.dataset.s; renderView(); },
  openOrder: (b, e) => { e.preventDefault(); openOrder(b.dataset.id); },
  saveOrder: (b) => saveOrder(b.dataset.id),
  cancelOrder: (b) => cancelOrder(b.dataset.id),
  printOrder: (b) => { const c = S.compras.find((x) => String(x.id) === b.dataset.id); if (c) printHTML("Pedido", receiptHTML({ id: c.id, dt: c.dt, cliente: compraCliente(c), itens: c.itens.map((i) => ({ nome: i.nome, qtd: i.qtd, preco: i.preco })), sub: c.total + n(c.desconto), desc: n(c.desconto), total: c.total, pay: c.forma_pagamento || "a definir" })); },
  exportPedidos: (b) => {
    let list = S.compras;
    if (b.dataset.rel) { const f = parseDateOnly(S.rel.from), t = addDays(parseDateOnly(S.rel.to), 1); list = list.filter((c) => inRange(c.dt, f, t)); }
    csvDownload(`papato-pedidos-${ymd(new Date())}.csv`, [["Pedido", "Data", "Cliente", "WhatsApp", "Origem", "Status", "Pagamento", "Itens", "Desconto", "Total", "Custo"], ...list.map((c) => [shortId(c.id), c.dt.toLocaleString("pt-BR"), compraCliente(c), compraZap(c), c.origem, c.status, c.forma_pagamento || "", c.itens.map((i) => `${i.qtd}x ${i.nome}`).join(" | "), nCsv(c.desconto), nCsv(c.total), nCsv(c.custo)])]);
  },
  // Caixa
  openCaixa, caixaMov, closeCaixa,
  // Produtos
  newProduct: () => productForm(),
  editProduct: (b) => productForm(prodById(b.dataset.id)),
  delProduct: (b) => delProduct(b.dataset.id),
  prodCat: (b) => { S.prod.cat = b.dataset.c; renderView(); },
  prodMode: (b) => { S.prod.mode = b.dataset.m; lsSet("prodMode", S.prod.mode); renderView(); },
  exportProdutos: () => csvDownload(`papato-produtos-${ymd(new Date())}.csv`, [["ID", "Nome", "Categoria", "Código", "Custo", "Preço", "Margem %", "Estoque", "Mínimo", "Vendidos 30d"], ...S.produtos.map((p) => [p.id, p.nome, p.categoria, p.codigo || "", nCsv(p.custo), nCsv(p.preco), p.custo && p.preco ? nCsv(((p.preco - p.custo) / p.preco) * 100) : "", p.estoque, p.minimo, soldUnits(p.id, 30)])]),
  // Estoque
  stockMove: (b) => stockMove(b.dataset.id, b.dataset.t || "entrada"),
  estMovTipo: (b) => { S.est.movTipo = b.dataset.t; renderView(); },
  copyRepo: async () => {
    const low = S.produtos.filter((p) => p.estoque <= p.minimo);
    const txt = "Reposição Papato:\n" + low.map((p) => `• ${sugestao(p)}x ${p.nome} (tem ${p.estoque})`).join("\n");
    try { await navigator.clipboard.writeText(txt); toast("Lista copiada", "Cole no WhatsApp do fornecedor", "ok"); } catch { toast("Não deu pra copiar", "", "err"); }
  },
  // Financeiro
  finPeriodo: (b) => { S.fin.periodo = b.dataset.p; renderView(); },
  finTipo: (b) => { S.fin.tipo = b.dataset.t; renderView(); },
  newLanc: (b) => lancForm(null, b.dataset.t),
  editLanc: (b) => lancForm(S.lancamentos.find((l) => l.id === b.dataset.id)),
  payLanc: async (b) => { const { error } = await sb.from("lancamentos").update({ pago: true, data: ymd(new Date()) }).eq("id", b.dataset.id); if (error) return toast("Erro", errMsg(error), "err"); toast("Conta marcada como paga", "", "ok"); reload("lancamentos"); },
  delLanc: async (b) => { if (!(await confirmBox("Excluir lançamento?", "Essa ação não pode ser desfeita.", { ok: "Excluir", danger: true }))) return; const { error } = await sb.from("lancamentos").delete().eq("id", b.dataset.id); if (error) return toast("Erro", errMsg(error), "err"); reload("lancamentos"); },
  exportFin: () => csvDownload(`papato-financeiro-${ymd(new Date())}.csv`, [["Data", "Tipo", "Categoria", "Descrição", "Valor", "Vencimento", "Pago", "Forma"], ...S.lancamentos.map((l) => [l.data, l.tipo, l.categoria, l.descricao, nCsv(l.valor), l.vencimento || "", l.pago ? "sim" : "não", l.forma_pagamento || ""])]),
  // Clientes
  cliSeg: (b) => { S.cli.seg = b.dataset.s; renderView(); },
  newCliente: () => clienteForm(),
  editCliente: (b, e) => { e.stopPropagation(); clienteForm(cliById(b.dataset.id)); },
  openCliente: (b) => openCliente(b.dataset.id),
  delCliente: async (b) => { const c = cliById(b.dataset.id); if (!(await confirmBox("Excluir cliente?", `<b>${esc(c?.nome)}</b> será removido. Pedidos antigos continuam no histórico.`, { ok: "Excluir", danger: true }))) return; const { error } = await sb.from("clientes").delete().eq("id", b.dataset.id); if (error) return toast("Não foi possível excluir", /foreign key|violates/.test(error.message) ? "Este cliente tem pedidos vinculados." : errMsg(error), "err"); closeDrawer(); reload("clientes"); },
  exportClientes: () => csvDownload(`papato-clientes-${ymd(new Date())}.csv`, [["Nome", "WhatsApp", "Instagram", "E-mail", "Aniversário", "Pedidos", "Total gasto", "Última compra", "Preferências"], ...S.clientes.map((c) => { const st = clienteStats(c); return [c.nome, fmtPhone(c.whatsapp), c.instagram || "", c.email || "", c.aniversario || "", st.pedidos, nCsv(st.gasto), st.last ? st.last.toLocaleDateString("pt-BR") : "", c.preferencias || ""]; })]),
  // Fornecedores
  newForn: () => fornForm(),
  editForn: (b) => fornForm(fornById(b.dataset.id)),
  delForn: async (b) => { const f = fornById(b.dataset.id); if (!(await confirmBox("Excluir fornecedor?", `<b>${esc(f?.nome)}</b> será removido.`, { ok: "Excluir", danger: true }))) return; await sb.from("produtos").update({ fornecedor_id: null }).eq("fornecedor_id", b.dataset.id); const { error } = await sb.from("fornecedores").delete().eq("id", b.dataset.id); if (error) return toast("Erro", errMsg(error), "err"); reload("fornecedores", "produtos"); },
  // Relatórios
  relPreset: (b) => {
    const p = b.dataset.p, now = new Date();
    const r = p === "hoje" ? [now, now] : p === "7" ? [addDays(now, -6), now] : p === "30" ? [addDays(now, -29), now] : p === "mes" ? [new Date(now.getFullYear(), now.getMonth(), 1), now] : p === "mesant" ? [new Date(now.getFullYear(), now.getMonth() - 1, 1), new Date(now.getFullYear(), now.getMonth(), 0)] : [new Date(now.getFullYear(), 0, 1), now];
    S.rel.from = ymd(r[0]); S.rel.to = ymd(r[1]); renderView();
  },
  exportRelProd: () => { const f = parseDateOnly(S.rel.from), t = addDays(parseDateOnly(S.rel.to), 1); csvDownload(`papato-produtos-vendidos-${S.rel.from}_${S.rel.to}.csv`, [["Produto", "Categoria", "Qtd", "Receita", "Custo", "Lucro"], ...productRanking(salesBetween(f, t)).map((p) => [p.nome, p.categoria, p.qtd, nCsv(p.receita), nCsv(p.custo), nCsv(p.receita - p.custo)])]); },
  // Config
  saveCfg, backup, importSite,
  fx: (b) => { Smoke.setLevel(b.dataset.l); renderView(); },
  testChime: () => { lsSet("sound", true); chime(); },
  notifPerm: async () => { if (!("Notification" in window)) return toast("Seu navegador não suporta notificações", "", "err"); const p = await Notification.requestPermission(); toast(p === "granted" ? "Notificações ativadas" : "Notificações bloqueadas", p === "granted" ? "Você será avisado de pedidos novos mesmo com a aba em segundo plano." : "Libere nas configurações do navegador.", p === "granted" ? "ok" : "err"); },
  changePass: async () => { const p = await promptBox("Trocar senha", "Nova senha (mín. 8 caracteres)", { type: "password" }); if (!p) return; if (p.length < 8) return toast("Senha muito curta", "", "err"); const { error } = await sb.auth.updateUser({ password: p }); error ? toast("Erro", errMsg(error), "err") : toast("Senha alterada", "", "ok"); },
  addAdmin: async () => { const u = cleanUser($("#newAdmin").value); if (u.length < 3) return toast("Usuário inválido", "Use 3+ letras/números, sem espaço.", "err"); const e = userToEmail(u); const { error } = await sb.from("painel_admins").insert({ email: e, nome: u }); if (error) return toast("Erro", errMsg(error), "err"); toast("Usuário autorizado", `Agora crie o login ${e} no Supabase`, "ok", 8000); reload("painel_admins"); },
  delAdmin: async (b) => { if (!(await confirmBox("Remover acesso?", `<b>${esc(emailToUser(b.dataset.e))}</b> não vai mais conseguir entrar no painel.`, { ok: "Remover", danger: true }))) return; const { error } = await sb.from("painel_admins").delete().eq("email", b.dataset.e); if (error) return toast("Erro", errMsg(error), "err"); reload("painel_admins"); }
};
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act]");
  if (!t || !ACT[t.dataset.act]) return;
  if (t.tagName === "A" && !t.getAttribute("href")?.startsWith("#")) return;
  ACT[t.dataset.act](t, e);
});

/* =================================================================== PALETA (Ctrl+K) */
let palSel = 0, palItems = [];
function openPalette() {
  $("#palette").classList.add("show"); overlay.classList.add("show");
  const i = $("#palInput"); i.value = ""; renderPalette(""); setTimeout(() => i.focus(), 50);
}
function closePalette() { $("#palette").classList.remove("show"); if (!$("#modal").classList.contains("show") && !$("#drawer").classList.contains("show")) overlay.classList.remove("show"); }
function renderPalette(q) {
  q = norm(q);
  const acts = [
    { g: "Ações", ic: "pdv", t: "Nova venda (frente de caixa)", run: () => go("pdv") },
    { g: "Ações", ic: "plus", t: "Cadastrar produto", run: () => productForm() },
    { g: "Ações", ic: "clientes", t: "Cadastrar cliente", run: () => clienteForm() },
    { g: "Ações", ic: "out", t: "Lançar despesa", run: () => lancForm(null, "saida") },
    { g: "Ações", ic: "caixa", t: "Abrir / fechar caixa", run: () => go("caixa") },
    ...VIEWS.map((v) => ({ g: "Ir para", ic: v.k, t: v.t, s: v.s, run: () => go(v.k) }))
  ];
  const prods = S.produtos.map((p) => ({ g: "Produtos", ic: "produtos", t: p.nome, s: `${brl(p.preco)} • ${p.estoque} un`, run: () => productForm(p) }));
  const clis = S.clientes.map((c) => ({ g: "Clientes", ic: "user", t: c.nome, s: fmtPhone(c.whatsapp), run: () => { go("clientes"); openCliente(c.id); } }));
  const peds = S.compras.slice(0, 300).map((c) => ({ g: "Pedidos", ic: "pedidos", t: `${shortId(c.id)} — ${compraCliente(c)}`, s: `${brl(c.total)} • ${STATUS[c.status]?.label || c.status}`, run: () => openOrder(c.id) }));
  const all = q ? [...acts, ...prods, ...clis, ...peds].filter((x) => norm(x.t + " " + (x.s || "")).includes(q)).slice(0, 30) : acts;
  palItems = all; palSel = 0;
  let g = "";
  $("#palList").innerHTML = all.map((x, i) => `${x.g !== g ? `<div class="pal-group">${esc((g = x.g))}</div>` : ""}<div class="pal-item ${i === 0 ? "sel" : ""}" data-i="${i}">${icon(x.ic)}<span>${esc(x.t)}</span><small>${esc(x.s || "")}</small></div>`).join("") || `<div class="empty">Nada encontrado</div>`;
}
$("#palInput").addEventListener("input", (e) => renderPalette(e.target.value));
$("#palInput").addEventListener("keydown", (e) => {
  const items = $$(".pal-item");
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); palSel = (palSel + (e.key === "ArrowDown" ? 1 : -1) + items.length) % Math.max(1, items.length); items.forEach((el, i) => el.classList.toggle("sel", i === palSel)); items[palSel]?.scrollIntoView({ block: "nearest" }); }
  if (e.key === "Enter" && palItems[palSel]) { const it = palItems[palSel]; closePalette(); it.run(); }
});
$("#palList").addEventListener("click", (e) => { const it = e.target.closest(".pal-item"); if (!it) return; const x = palItems[n(it.dataset.i)]; closePalette(); x.run(); });
overlay.addEventListener("click", closePalette);

/* =================================================================== TECLADO */
document.addEventListener("keydown", (e) => {
  if (!S.user) return;
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#palette").classList.contains("show") ? closePalette() : openPalette(); return; }
  if (e.key === "Escape") { if ($("#palette").classList.contains("show")) closePalette(); else if ($("#modal").classList.contains("show")) closeModal(); else if ($("#drawer").classList.contains("show")) closeDrawer(); return; }
  if (S.view === "pdv" && e.key === "F2") { e.preventDefault(); finishSale(); return; }
  if (S.view === "pdv" && e.key === "/" && !typing) { e.preventDefault(); $("#pdvSearch")?.focus(); }
});
function goBack() {
  if ($("#modal").classList.contains("show")) return closeModal();
  if ($("#drawer").classList.contains("show")) return closeDrawer();
  if (navDepth > 0) history.back(); else go("dashboard");
}
addEventListener("popstate", (e) => {
  if (!S.user) return;
  // voltar do celular com algo aberto: fecha primeiro
  if ($("#modal").classList.contains("show")) closeModal();
  if ($("#drawer").classList.contains("show")) closeDrawer();
  if (document.body.classList.contains("sb-open")) document.body.classList.remove("sb-open");
  navDepth = Math.max(0, navDepth - 1);
  const v = e.state?.view || location.hash.slice(1) || "dashboard";
  if (v !== S.view) go(v, false, "pop");
});
addEventListener("resize", debounce(() => { if (["dashboard", "relatorios"].includes(S.view)) renderView(true); }, 300));

/* =================================================================== START */
boot().catch((e) => { console.error(e); showLogin(); $("#loginErr").textContent = errMsg(e); });

})();
