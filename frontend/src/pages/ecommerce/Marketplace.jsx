// src/pages/ecommerce/Marketplace.jsx
/**
 * MARKETPLACE B2B (Ecosysval)
 * -------------------------------------------------------
 * ✅ Objetivo:
 * - Mostrar dinámicamente las empresas con conexión comercial aceptada.
 * - Buscador por nombre/categoría/proveedor.
 * - Tarjetas dinámicas con estilo dark glassmorphism y botón placeholder.
 */
import React, { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search, SlidersHorizontal, BadgeCheck, MapPin, Handshake, Sparkles } from "lucide-react";
import Layout from "../../components/Layout";
import { PAISES, categorias } from "../../data/ecommerceMock";

export default function Marketplace() {
  const navigate = useNavigate();
  const location = useLocation();

  // -------------------------
  // Carga de empresas conectadas (dinámicas)
  // -------------------------
  const [productosConectados, setProductosConectados] = useState([]);

  useEffect(() => {
    try {
      const storedList = JSON.parse(localStorage.getItem("conexionesAceptadas") || "[]");
      const singleStored = JSON.parse(localStorage.getItem("empresaConectada") || "null");
      const fromNavState = location.state?.empresaConectada;

      const mapa = new Map();

      if (Array.isArray(storedList)) {
        storedList.forEach((p) => p?.id && mapa.set(p.id, p));
      }
      if (singleStored?.id) {
        mapa.set(singleStored.id, singleStored);
      }
      if (fromNavState?.id) {
        mapa.set(fromNavState.id, fromNavState);
      }

      setProductosConectados(Array.from(mapa.values()));
    } catch (e) {
      console.warn("Error cargando productos conectados:", e);
      setProductosConectados([]);
    }
  }, [location.state]);

  // -------------------------
  // Filtros
  // -------------------------
  const [pais, setPais] = useState("MX");
  const [tipo, setTipo] = useState("Todos");
  const [categoria, setCategoria] = useState("Todas");
  const [q, setQ] = useState("");

  const currency = useMemo(
    () => PAISES.find((p) => p.code === pais)?.currency || "MXN",
    [pais]
  );

  // -------------------------
  // Filtrado dinámico
  // -------------------------
  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    return productosConectados
      .filter((x) => (pais ? (x.pais || "MX") === pais : true))
      .filter((x) => (tipo === "Todos" ? true : x.tipo === tipo))
      .filter((x) => (categoria === "Todas" ? true : x.categoria === categoria))
      .filter((x) => {
        if (!term) return true;
        return (
          (x.nombre || "").toLowerCase().includes(term) ||
          (x.categoria || "").toLowerCase().includes(term) ||
          (x.proveedor?.nombre || "").toLowerCase().includes(term) ||
          (x.descripcion || "").toLowerCase().includes(term)
        );
      });
  }, [productosConectados, pais, tipo, categoria, q]);

  return (
    <Layout>
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Top bar (Title + botones) */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="rounded-3xl border border-border bg-surface/60 backdrop-blur-xl shadow-pro px-6 py-4">
            <div className="flex items-center gap-2">
              <h1 className="text-text font-extrabold text-lg md:text-xl">
                Marketplace B2B
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                <Sparkles className="w-3 h-3" /> Red de Socios
              </span>
            </div>
            <p className="text-muted text-sm mt-1">
              Catálogo de productos y acuerdos con tus socios comerciales verificados.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => navigate("/ecommerce/cotizaciones")}
              className="rounded-full border border-border bg-surface/60 hover:bg-surface transition px-4 py-2.5 text-text text-sm font-semibold shadow-pro"
            >
              Ir a Cotizaciones
            </button>
            <button
              type="button"
              onClick={() => navigate("/ecommerce/comparador")}
              className="rounded-full bg-accent px-5 py-2.5 text-sm font-extrabold text-slate-900 shadow-pro hover:brightness-95 transition"
            >
              Comparador
            </button>
          </div>
        </div>

        {/* FILTROS */}
        <section className="rounded-3xl border border-border bg-surface/60 backdrop-blur-xl shadow-pro p-5 text-text">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative w-full lg:max-w-xl">
              <Search className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar productos, servicios, socio conectado..."
                className={[
                  "w-full pl-11 pr-4 py-3 rounded-2xl",
                  "bg-surface/60 border border-border",
                  "text-text placeholder:text-muted/70 outline-none",
                  "focus:ring-2 focus:ring-ring/40",
                ].join(" ")}
              />
            </div>
            {/* Selects */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="inline-flex items-center gap-2 text-muted text-sm">
                <SlidersHorizontal className="w-4 h-4" />
                Filtros:
              </span>
              <Select
                value={pais}
                onChange={setPais}
                options={PAISES.map((p) => ({
                  value: p.code,
                  label: `${p.name} (${p.currency})`,
                }))}
              />
              <Select
                value={tipo}
                onChange={setTipo}
                options={[
                  { value: "Todos", label: "Todos" },
                  { value: "Producto", label: "Producto" },
                  { value: "Servicio", label: "Servicio" },
                  { value: "Compra", label: "Compra" },
                  { value: "Venta", label: "Venta" },
                ]}
              />
              <Select
                value={categoria}
                onChange={setCategoria}
                options={[
                  { value: "Todas", label: "Todas" },
                  ...categorias.map((c) => ({ value: c, label: c })),
                ]}
              />
            </div>
          </div>
          <div className="mt-3 text-muted text-sm">
            Mostrando <span className="text-text font-semibold">{items.length}</span> socio(s) conectado(s) en{" "}
            <span className="text-text font-semibold">{pais}</span> • Moneda:{" "}
            <span className="text-accent font-semibold">{currency}</span>
          </div>
        </section>

        {/* GRID DE EMPRESAS CONECTADAS */}
        {items.length > 0 ? (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((x) => (
              <article
                key={x.id}
                className={[
                  "rounded-3xl border border-border bg-surface/60 backdrop-blur-xl shadow-pro p-5",
                  "hover:bg-surface/75 hover:-translate-y-0.5 transition",
                  "text-text relative overflow-hidden flex flex-col justify-between",
                ].join(" ")}
              >
                {/* Glow decorativo */}
                <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-accent/18 blur-3xl" />

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-muted text-xs">
                        {x.tipo} • {x.categoria} • {x.incoterm || "FOB"}
                      </div>
                      <div className="font-extrabold text-base mt-1 truncate text-white">
                        {x.nombre}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-border bg-surface/40 px-3 py-1 text-[11px] text-muted flex items-center gap-1">
                      ⭐ {x.rating || 5.0}
                    </span>
                  </div>

                  {x.descripcion && (
                    <p className="mt-2 text-xs text-muted line-clamp-2">
                      {x.descripcion}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div className="rounded-2xl border border-border bg-surface/40 px-3 py-2">
                      <div className="text-muted text-[11px]">Transacción</div>
                      <div className="font-extrabold text-accent capitalize">
                        {x.tipo || "Convenio B2B"}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-border bg-surface/40 px-3 py-2">
                      <div className="text-muted text-[11px]">Volumen / Unidad</div>
                      <div className="font-semibold truncate">{x.unidad || "1 unidad"}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate flex items-center gap-1.5 text-white">
                      {x.proveedor?.verificado && (
                        <BadgeCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      <span className="truncate">{x.proveedor?.nombre || "Socio Comercial"}</span>
                    </div>
                    <div className="text-muted text-xs flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {x.proveedor?.ciudad || "México"}, {x.proveedor?.estado || "Nacional"}
                      </span>
                    </div>
                  </div>

                  {/* Botón placeholder no funcional con diseño integrado */}
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="shrink-0 rounded-2xl bg-accent/90 border border-accent/40 px-4 py-2 text-xs font-extrabold text-slate-900 shadow-pro cursor-default transition opacity-90 select-none"
                  >
                    Conectado
                  </button>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <div className="rounded-3xl border border-border bg-surface/60 backdrop-blur-xl shadow-pro p-12 text-center text-text">
            <div className="mx-auto mb-4 h-16 w-16 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center text-accent">
              <Handshake className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">
              No hay conexiones comerciales activas aún
            </h3>
            <p className="text-muted text-sm max-w-md mx-auto">
              Cuando aceptes una solicitud de conexión desde tus notificaciones, la empresa y sus productos acordados aparecerán aquí para gestionar acuerdos comerciales.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}

/* -------------------- UI helpers -------------------- */
function Select({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={[
        "rounded-2xl px-4 py-3 text-sm outline-none",
        "bg-surface/60 border border-border text-text",
        "focus:ring-2 focus:ring-ring/40",
      ].join(" ")}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-slate-800 text-white">
          {o.label}
        </option>
      ))}
    </select>
  );
}