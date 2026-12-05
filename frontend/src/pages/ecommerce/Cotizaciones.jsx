// src/pages/ecommerce/Cotizaciones.jsx
/**
 * COTIZACIONES INTELIGENTES (Ecom) - B2B
 * -------------------------------------------------------
 * Theme:
 * - Tokens: bg-surface, text-text, text-muted, border-border, ring-ring.
 * - Despliega los datos de la empresa comercial aceptada recientemente.
 * - Conserva al 100% todos los inputs y cálculos existentes.
 */
import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FileText, Truck, TrendingUp, Handshake, Building2, ShieldCheck, MapPin, Tag, Mail, Sparkles } from "lucide-react";
import Layout from "../../components/Layout";
import { FX_MOCK, PAISES, productosMock } from "../../data/ecommerceMock";

export default function Cotizaciones() {
  const location = useLocation();
  const navigate = useNavigate();

  // Recupera la empresa conectada desde location.state o localStorage
  const empresaConectada = useMemo(() => {
    if (location.state?.empresaConectada) return location.state.empresaConectada;
    try {
      const stored = localStorage.getItem("empresaConectada");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, [location.state]);

  const preselect = location.state?.selectedId || "";
  const [selectedId, setSelectedId] = useState(preselect);
  const [destino, setDestino] = useState("MX");
  const [cantidad, setCantidad] = useState(10);

  const item = useMemo(() => productosMock.find((x) => x.id === selectedId) || null, [selectedId]);

  const calc = useMemo(() => {
    if (!item) return null;
    const disc = cantidad >= 100 ? 0.12 : cantidad >= 50 ? 0.08 : cantidad >= 20 ? 0.04 : 0;
    const subtotal = item.precioBase * cantidad * (1 - disc);
    const lead = item.tiemposEntrega?.[destino] ?? 7;
    const logistics = Math.max(25, subtotal * 0.02) + lead * 3;
    const outCurrency = PAISES.find((p) => p.code === destino)?.currency || "MXN";
    const totalConverted = convert(subtotal + logistics, item.moneda, outCurrency);
    return { disc, subtotal, logistics, lead, outCurrency, totalConverted };
  }, [item, destino, cantidad]);

  return (
    <Layout>
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Top bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="rounded-3xl border border-border bg-surface/60 backdrop-blur-xl shadow-pro px-6 py-4">
            <h1 className="text-text font-extrabold text-lg md:text-xl">
              Cotizaciones inteligentes
            </h1>
            <p className="text-muted text-sm mt-1">
              Volumen + logística + lead time + conversión de moneda (demo).
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => navigate("/ecommerce/marketplace")}
              className={[
                "rounded-2xl px-4 py-3 text-sm font-semibold transition shadow-pro",
                "border border-border bg-surface/60 text-text hover:bg-surface",
              ].join(" ")}
            >
              Volver al Marketplace
            </button>
          </div>
        </div>

        {/* BANNER DE EMPRESA CONECTADA (Aparece cuando aceptas una conexión B2B) */}
        {empresaConectada && (
          <div className="rounded-3xl border border-border bg-surface/60 backdrop-blur-xl p-6 shadow-2xl text-text">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-yellow-400/20 border border-yellow-400/40 flex items-center justify-center text-yellow-300 flex-shrink-0 shadow-lg">
                  <Handshake className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs uppercase tracking-wider font-extrabold text-yellow-400 bg-yellow-400/10 px-2.5 py-0.5 rounded-full border border-yellow-400/20">
                      Socio Comercial B2B Aceptado
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-green-300 bg-green-500/10 px-2.5 py-0.5 rounded-full border border-green-500/20 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" /> Conexión Activa
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-white mt-1">
                    {empresaConectada.razonSocial || empresaConectada.nombre}
                  </h2>
                  <p className="text-xs text-muted flex items-center gap-3 mt-1 flex-wrap">
                    {empresaConectada.rfc && (
                      <span>RFC: <strong className="text-text">{empresaConectada.rfc}</strong></span>
                    )}
                    {empresaConectada.sector && (
                      <span>Sector: <strong className="text-text">{empresaConectada.sector}</strong></span>
                    )}
                    {(empresaConectada.ubicacion || empresaConectada.pais) && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-muted" /> {empresaConectada.ubicacion || empresaConectada.pais}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Detalles y sugerencia */}
              <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                {empresaConectada.incoterms && (
                  <div className="rounded-2xl border border-border bg-surface/50 px-3.5 py-2 text-xs">
                    <span className="text-muted block text-[10px] uppercase font-bold">Incoterm Acordado</span>
                    <span className="font-extrabold text-yellow-300">{empresaConectada.incoterms}</span>
                  </div>
                )}
                <div className="rounded-2xl border border-border bg-surface/50 px-3.5 py-2 text-xs">
                  <span className="text-muted block text-[10px] uppercase font-bold">Contacto Aliado</span>
                  <span className="font-bold text-text flex items-center gap-1">
                    <Mail className="w-3 h-3 text-muted" /> {empresaConectada.correo || "contacto@sociob2b.com"}
                  </span>
                </div>
              </div>
            </div>

            {/* Productos/Insumos del socio */}
            {Array.isArray(empresaConectada.productos) && empresaConectada.productos.length > 0 && (
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-muted flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-yellow-400" /> Insumos / Productos disponibles del socio:
                </span>
                {empresaConectada.productos.map((prod, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-text/90">
                    {prod}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Contenido — igual */}
        <section className="grid gap-4 lg:grid-cols-[1fr_420px]">
          <div className="rounded-3xl border border-border bg-surface/60 backdrop-blur-xl shadow-pro p-6 text-text">
            <div className="grid gap-3 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="text-muted text-xs font-semibold">Producto / Servicio</label>
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className={[
                    "mt-1 w-full rounded-2xl px-3 py-2.5 text-sm outline-none transition",
                    "border border-border bg-surface/60 text-text",
                    "focus:ring-2 focus:ring-ring/40",
                  ].join(" ")}
                >
                  <option value="">Selecciona…</option>
                  {productosMock.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} ({p.moneda})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-muted text-xs font-semibold">Destino</label>
                <select
                  value={destino}
                  onChange={(e) => setDestino(e.target.value)}
                  className={[
                    "mt-1 w-full rounded-2xl px-3 py-2.5 text-sm outline-none transition",
                    "border border-border bg-surface/60 text-text",
                    "focus:ring-2 focus:ring-ring/40",
                  ].join(" ")}
                >
                  {PAISES.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-muted text-xs font-semibold">Cantidad</label>
                <input
                  type="number"
                  min={1}
                  value={cantidad}
                  onChange={(e) => setCantidad(Number(e.target.value || 1))}
                  className={[
                    "mt-1 w-full rounded-2xl px-3 py-2.5 text-sm outline-none transition",
                    "border border-border bg-surface/60 text-text",
                    "focus:ring-2 focus:ring-ring/40",
                  ].join(" ")}
                />
                <div className="text-muted text-xs mt-1">Descuento demo según volumen.</div>
              </div>
            </div>
            {!item ? (
              <div className="mt-6 text-muted">Selecciona un producto para generar una cotización.</div>
            ) : (
              <div className="mt-6 grid gap-3 md:grid-cols-3">
                <Card label="Precio base" value={formatMoney(item.precioBase, item.moneda)} />
                <Card label="Unidad" value={item.unidad} />
                <Card label="Incoterm" value={item.incoterm} />
                <div className="md:col-span-3 rounded-2xl border border-border bg-surface/40 p-4">
                  <div className="text-xs text-muted">Notas</div>
                  <div className="mt-1 text-sm text-text/90">
                    Lead time estimado según destino y costo logístico demo.
                  </div>
                </div>
                <div className="md:col-span-3 flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate("/ecommerce/checkout", { state: { selectedId: item.id } })}
                    className={[
                      "rounded-2xl px-5 py-3 font-extrabold transition shadow-pro inline-flex items-center gap-2",
                      "bg-accent text-slate-900 hover:brightness-95",
                    ].join(" ")}
                  >
                    <FileText className="w-5 h-5" />
                    Continuar a checkout
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/ecommerce/producto/${item.id}`)}
                    className={[
                      "rounded-2xl px-5 py-3 font-semibold transition shadow-pro",
                      "border border-border bg-surface/60 text-text hover:bg-surface",
                    ].join(" ")}
                  >
                    Ver detalle
                  </button>
                </div>
              </div>
            )}
          </div>
          <aside className="rounded-3xl border border-border bg-surface/60 backdrop-blur-xl shadow-pro p-6 h-fit text-text">
            <div className="font-extrabold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-accent" />
              Resumen de cotización
            </div>
            {!calc ? (
              <div className="mt-4 text-muted text-sm">
                Aquí verás el total estimado cuando selecciones un producto.
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-sm">
                <Row label="Descuento por volumen" value={`${Math.round(calc.disc * 100)}%`} />
                <Row label="Subtotal" value={formatMoney(calc.subtotal, item.moneda)} />
                <Row
                  label={
                    <span className="inline-flex items-center gap-2">
                      <Truck className="w-4 h-4 text-muted" /> Logística estimada
                    </span>
                  }
                  value={formatMoney(calc.logistics, item.moneda)}
                />
                <Row label="Lead time" value={`${calc.lead} días`} />
                <div className="h-px bg-border my-2" />
                <Row
                  label={<span className="font-extrabold text-text">Total (convertido)</span>}
                  value={
                    <span className="font-extrabold text-text">
                      {formatMoney(calc.totalConverted, calc.outCurrency)}
                    </span>
                  }
                />
                <div className="rounded-2xl border border-border bg-surface/40 p-4 text-muted text-xs">
                  Conversión demo.
                </div>
              </div>
            )}
          </aside>
        </section>
      </div>
    </Layout>
  );
}

/* -------------------- UI helpers -------------------- */
function Card({ label, value }) {
  return (
    <div className="rounded-2xl border border-border bg-surface/40 px-4 py-3">
      <div className="text-muted text-[11px]">{label}</div>
      <div className="text-text font-extrabold mt-0.5">{value}</div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="text-muted">{label}</div>
      <div className="text-right text-text/90">{value}</div>
    </div>
  );
}

function formatMoney(v, currency) {
  try {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(v);
  } catch {
    return `${currency} ${v}`;
  }
}

function convert(amount, from, to) {
  if (from === to) return amount;
  let usd = amount;
  if (from === "MXN") usd = amount / FX_MOCK.USD_MXN;
  if (from === "CAD") usd = amount / FX_MOCK.USD_CAD;
  if (to === "USD") return usd;
  if (to === "MXN") return usd * FX_MOCK.USD_MXN;
  if (to === "CAD") return usd * FX_MOCK.USD_CAD;
  return amount;
}