// src/pages/Perfil.jsx
import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { createPortal } from "react-dom";
import {
  Camera,
  Building2,
  Pencil,
  Save,
  X,
  Loader2,
  CheckCircle2,
  FileDown,
  Mail,
  MapPin,
  User,
  Globe,
  Users,
  Calendar,
  DollarSign,
  Target,
  Package,
  Wrench,
  Leaf,
  Store,
  Truck,
  Award,
} from "lucide-react";
import { toast } from "sonner";
import ResenasSection from "../components/ResenasSection";
import HistorialInteracciones from "../components/HistorialInteracciones";
import SkeletonPerfilEmpresa from "../components/SkeletonPerfilEmpresa";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const OPCIONES_ODS = [
  "Fin de la Pobreza",
  "Hambre Cero",
  "Salud y Bienestar",
  "Educación y Calidad",
  "Igualdad de Género",
  "Agua Limpia y Saneamiento",
  "Energía asequible y no Contaminante",
  "Trabajo Decente y Crecimiento Económico",
  "Industria Innovación e Infraestructura",
  "Reducción de las Desigualdades",
  "Ciudades y Comunidades Sostenibles",
  "Producción y consumo responsable",
  "Acción por el Clima",
  "Vida Submarina",
  "Vida de Ecosistemas Terrestres",
  "Paz, Justicia e Instituciones Sólidas",
  "Alianzas para Lograr los Objetivos",
];

export default function Perfil() {
  const [empresa, setEmpresa] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  // Estados del modal
  const [modalAbierto, setModalAbierto] = useState(false);
  const [datosForm, setDatosForm] = useState({
    razonSocial: "",
    correo: "",
    rfc: "",
    sectorScian: "",
    representante: "",
    paginaWeb: "",
    estado: "",
    empleados: "",
    antiguedad: "",
    volumenVentas: "",
    ambito: "",
    mision: "",
    vision: "",
    productos: "",
    servicios: "",
    ods: [],
    actividadesOds: "",
    tieneSucursales: false,
    sucursales: "",
    tieneSocios: false,
    socios: "",
    tiposOperaciones: "",
    paisesImportacion: "",
    paisesExportacion: "",
    transporteExtranjero: "",
    transporteNacional: "",
  });
  const [guardando, setGuardando] = useState(false);
  const [tab, setTab] = useState("perfil");

  // Helper: convierte cualquier valor a array de forma segura
  function toArray(value) {
    if (Array.isArray(value)) return value;
    if (typeof value === "string" && value.trim()) {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed;
      } catch (_) {}
      return value.split(",").map((v) => v.trim()).filter(Boolean);
    }
    return [];
  }

  // Prepara los datos para el formulario de edición
  function abrirModalEdicion() {
    if (!empresa) return;
    setDatosForm({
      razonSocial: empresa.razonSocial || "",
      correo: empresa.correo || "",
      rfc: empresa.rfc || "",
      sectorScian: empresa.sectorScian || "",
      representante: empresa.representante || "",
      paginaWeb: empresa.paginaWeb || "",
      estado: empresa.estado || empresa.ubicacion || "",
      empleados: empresa.empleados || "",
      antiguedad: empresa.antiguedad || "",
      volumenVentas: empresa.volumenVentas || "",
      ambito: empresa.ambito || "",
      mision: empresa.mision || "",
      vision: empresa.vision || "",
      productos: Array.isArray(empresa.productos) ? empresa.productos.join(", ") : (empresa.productos || ""),
      servicios: Array.isArray(empresa.servicios) ? empresa.servicios.join(", ") : (empresa.servicios || ""),
      ods: Array.isArray(empresa.ods) ? empresa.ods.map(Number) : [],
      actividadesOds: Array.isArray(empresa.actividadesOds) ? empresa.actividadesOds.join(", ") : (empresa.actividadesOds || ""),
      tieneSucursales: Boolean(empresa.tieneSucursales),
      sucursales: Array.isArray(empresa.sucursales) ? empresa.sucursales.join(", ") : (empresa.sucursales || ""),
      tieneSocios: Boolean(empresa.tieneSocios),
      socios: Array.isArray(empresa.socios) ? empresa.socios.join(", ") : (empresa.socios || ""),
      tiposOperaciones: Array.isArray(empresa.tiposOperaciones) ? empresa.tiposOperaciones.join(", ") : (empresa.tiposOperaciones || ""),
      paisesImportacion: Array.isArray(empresa.paisesImportacion) ? empresa.paisesImportacion.join(", ") : (empresa.paisesImportacion || ""),
      paisesExportacion: Array.isArray(empresa.paisesExportacion) ? empresa.paisesExportacion.join(", ") : (empresa.paisesExportacion || ""),
      transporteExtranjero: Array.isArray(empresa.transporteExtranjero) ? empresa.transporteExtranjero.join(", ") : (empresa.transporteExtranjero || ""),
      transporteNacional: Array.isArray(empresa.transporteNacional) ? empresa.transporteNacional.join(", ") : (empresa.transporteNacional || ""),
    });
    setModalAbierto(true);
  }

  // Bloquea el scroll del body cuando el modal está abierto
  useEffect(() => {
    if (modalAbierto) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [modalAbierto]);

  useEffect(() => {
    cargarEmpresa();
  }, []);

  async function cargarEmpresa() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/empresas/mi-empresa`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        const empresaNormalizada = {
          ...data,
          productos: toArray(data.productos),
          servicios: toArray(data.servicios),
          ods: toArray(data.ods),
          actividadesOds: toArray(data.actividadesOds),
          sucursales: toArray(data.sucursales),
          socios: toArray(data.socios),
          tiposOperaciones: toArray(data.tiposOperaciones),
          paisesImportacion: toArray(data.paisesImportacion),
          paisesExportacion: toArray(data.paisesExportacion),
          transporteExtranjero: toArray(data.transporteExtranjero),
          transporteNacional: toArray(data.transporteNacional),
        };
        setEmpresa(empresaNormalizada);
      } else if (res.status === 404) {
        setError("No tienes una empresa registrada aún.");
      } else if (res.status === 401) {
        setError("Tu sesión ha expirado. Por favor inicia sesión de nuevo.");
      } else {
        throw new Error(`Error ${res.status}`);
      }
    } catch (e) {
      console.error(e);
      setError("No se pudo cargar el perfil empresarial.");
    } finally {
      setLoading(false);
    }
  }

  async function descargarPDF() {
    if (!empresa?.id) return;
    setDownloading(true);
    try {
      const res = await fetch(`${API_URL}/empresas/${empresa.id}/reporte`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Error al generar PDF");
      const data = await res.json();
      if (data?.url) {
        const link = document.createElement("a");
        link.href = `${API_URL}${data.url}`;
        link.download = `perfil_${empresa.razonSocial || "empresa"}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (e) {
      console.error(e);
      setError("No se pudo generar el PDF.");
    } finally {
      setDownloading(false);
    }
  }

  // Guardar cambios editados
  async function guardarCambios(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      const parseList = (val) => {
        if (Array.isArray(val)) return val;
        if (typeof val === "string") {
          return val.split(",").map((s) => s.trim()).filter(Boolean);
        }
        return [];
      };

      const payload = {
        ...datosForm,
        productos: parseList(datosForm.productos),
        servicios: parseList(datosForm.servicios),
        actividadesOds: parseList(datosForm.actividadesOds),
        sucursales: datosForm.tieneSucursales ? parseList(datosForm.sucursales) : [],
        socios: datosForm.tieneSocios ? parseList(datosForm.socios) : [],
        tiposOperaciones: parseList(datosForm.tiposOperaciones),
        paisesImportacion: parseList(datosForm.paisesImportacion),
        paisesExportacion: parseList(datosForm.paisesExportacion),
        transporteExtranjero: parseList(datosForm.transporteExtranjero),
        transporteNacional: parseList(datosForm.transporteNacional),
        ods: Array.isArray(datosForm.ods) ? datosForm.ods : [],
        tieneSucursales: Boolean(datosForm.tieneSucursales),
        tieneSocios: Boolean(datosForm.tieneSocios),
      };

      const res = await fetch(`${API_URL}/empresas/${empresa.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        const normalizada = {
          ...data,
          productos: toArray(data.productos),
          servicios: toArray(data.servicios),
          ods: toArray(data.ods),
          actividadesOds: toArray(data.actividadesOds),
          sucursales: toArray(data.sucursales),
          socios: toArray(data.socios),
          tiposOperaciones: toArray(data.tiposOperaciones),
          paisesImportacion: toArray(data.paisesImportacion),
          paisesExportacion: toArray(data.paisesExportacion),
          transporteExtranjero: toArray(data.transporteExtranjero),
          transporteNacional: toArray(data.transporteNacional),
        };
        setEmpresa(normalizada);
        setModalAbierto(false);
        toast.success("Perfil empresarial actualizado con éxito");
      } else {
        toast.error(data.message || "No se pudo actualizar");
      }
    } catch (err) {
      console.error("Error actualizando perfil:", err);
      toast.error("Error de conexión al guardar");
    } finally {
      setGuardando(false);
    }
  }

  const toggleOds = (odsNum) => {
    const currentOds = Array.isArray(datosForm.ods) ? datosForm.ods : [];
    if (currentOds.includes(odsNum)) {
      setDatosForm({ ...datosForm, ods: currentOds.filter((n) => n !== odsNum) });
    } else {
      setDatosForm({ ...datosForm, ods: [...currentOds, odsNum].sort((a, b) => a - b) });
    }
  };

  // ==========================================
  // ESTADOS DE CARGA
  // ==========================================
  if (loading) {
    return (
      <Layout>
        <SkeletonPerfilEmpresa />
      </Layout>
    );
  }

  if (!empresa) {
    return (
      <Layout>
        <div className="rounded-3xl border border-white/10 bg-[#071326]/85 backdrop-blur-xl p-8 text-center shadow-2xl">
          <Building2 className="w-16 h-16 mx-auto text-white/40 mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">
            No tienes empresa registrada
          </h2>
          <p className="text-white/60">{error}</p>
        </div>
      </Layout>
    );
  }

  // ==========================================
  // RENDER PRINCIPAL
  // ==========================================
  return (
    <>
      <Layout>
        <div className="max-w-6xl mx-auto space-y-6">
          {/* ===== HEADER ===== */}
          <div className="rounded-3xl border border-white/10 bg-[#071326]/85 backdrop-blur-xl p-6 md:p-8 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold text-white">
                  Perfil Empresarial
                </h1>
                <p className="text-white/60 mt-1">
                  Información completa de tu empresa registrada.
                </p>
              </div>
              {/* Botones del header */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setTab("perfil")}
                  className={`px-4 py-2 rounded-2xl inline-flex items-center gap-2 font-semibold transition border ${
                    tab === "perfil"
                      ? "bg-accent text-slate-900 border-accent shadow-pro"
                      : "bg-white/5 text-white border-white/10 hover:bg-white/10"
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  Mi Empresa
                </button>
                <button
                  type="button"
                  onClick={() => setTab("historial")}
                  className={`px-4 py-2 rounded-2xl inline-flex items-center gap-2 font-semibold transition border ${
                    tab === "historial"
                      ? "bg-accent text-slate-900 border-accent shadow-pro"
                      : "bg-white/5 text-white border-white/10 hover:bg-white/10"
                  }`}
                >
                  <Award className="w-4 h-4" />
                  Historial
                </button>
                {tab === "perfil" && (
                  <button
                    onClick={abrirModalEdicion}
                    className="bg-white/10 hover:bg-white/15 active:scale-95 text-white px-4 py-2 rounded-2xl inline-flex items-center gap-2 font-semibold transition border border-white/10"
                  >
                    <Pencil className="w-4 h-4" />
                    Editar Perfil
                  </button>
                )}
                {tab === "perfil" && (
                  <button
                    onClick={descargarPDF}
                    disabled={downloading}
                    className="bg-white/10 hover:bg-white/15 active:scale-95 text-white px-4 py-2 rounded-2xl inline-flex items-center gap-2 font-semibold transition border border-white/10 disabled:opacity-50"
                  >
                    {downloading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileDown className="w-4 h-4" />
                    )}
                    Descargar PDF
                  </button>
                )}
              </div>
            </div>
            {/* Plan actual */}
            {empresa.paquete && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-400/20 border border-yellow-400/40">
                <Award className="w-4 h-4 text-yellow-300" />
                <span className="text-yellow-100 font-semibold uppercase">
                  Plan {empresa.paquete}
                </span>
              </div>
            )}
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-red-500/20 border border-red-500/40 text-red-200">
              {error}
            </div>
          )}

          {/* ===== CONTENIDO SEGÚN PESTAÑA ===== */}
          {tab === "historial" ? (
            <HistorialInteracciones />
          ) : (
            <>
              {/* SECCIÓN 1: Datos generales */}
              <SectionCard icon={<Building2 />} title="Datos generales de la empresa">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Razón social" value={empresa.razonSocial} />
                  <Field label="Correo electrónico" value={empresa.correo} icon={<Mail size={14} />} />
                  <Field label="RFC" value={empresa.rfc} />
                  <Field label="Sector SCIAN" value={empresa.sectorScian} />
                  <Field label="Representante legal" value={empresa.representante} icon={<User size={14} />} />
                  <Field label="Página web" value={empresa.paginaWeb} icon={<Globe size={14} />} />
                  <Field label="Estado" value={empresa.estado || empresa.ubicacion} icon={<MapPin size={14} />} />
                  <Field label="Empleados" value={empresa.empleados} icon={<Users size={14} />} />
                  <Field label="Antigüedad" value={empresa.antiguedad} icon={<Calendar size={14} />} />
                  <Field label="Volumen de ventas anual" value={empresa.volumenVentas} icon={<DollarSign size={14} />} />
                  <Field label="Ámbito" value={empresa.ambito} />
                </div>
              </SectionCard>

              {/* SECCIÓN 2: Misión y visión */}
              <SectionCard icon={<Target />} title="Misión y visión">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Misión" value={empresa.mision} multiline />
                  <Field label="Visión" value={empresa.vision} multiline />
                </div>
              </SectionCard>

              {/* SECCIÓN 3: Productos y servicios */}
              <SectionCard icon={<Package />} title="Productos y servicios">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ListField label="Productos" items={empresa.productos} />
                  <ListField label="Servicios" items={empresa.servicios} />
                </div>
              </SectionCard>

              {/* SECCIÓN 4: ODS */}
              <SectionCard icon={<Leaf />} title="Objetivos de Desarrollo Sostenible (ODS)">
                {empresa.ods && Array.isArray(empresa.ods) && empresa.ods.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                    {empresa.ods.map((odsNum) => (
                      <div
                        key={odsNum}
                        className="flex items-center gap-2 p-2 rounded-lg bg-green-500/10 border border-green-500/30"
                      >
                        <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                        <span className="text-white/90 text-sm">
                          {odsNum}. {OPCIONES_ODS[odsNum - 1]}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-white/50 italic mb-4">No hay ODS seleccionados.</p>
                )}
                <ListField label="Actividades para promover los ODS" items={empresa.actividadesOds} />
              </SectionCard>

              {/* SECCIÓN 5: Sucursales y socios */}
              <SectionCard icon={<Store />} title="Sucursales y socios comerciales">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <p className="text-white/60 text-sm mb-1">¿Tiene sucursales?</p>
                    <p className="text-white text-lg font-semibold">
                      {empresa.tieneSucursales ? "Sí" : "No"}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/60 text-sm mb-1">¿Tiene socios comerciales?</p>
                    <p className="text-white text-lg font-semibold">
                      {empresa.tieneSocios ? "Sí" : "No"}
                    </p>
                  </div>
                </div>
                {empresa.tieneSucursales && (
                  <div className="mb-4">
                    <ListField label="Estados con sucursales" items={empresa.sucursales} />
                  </div>
                )}
                {empresa.tieneSocios && (
                  <ListField label="Principales socios comerciales" items={empresa.socios} />
                )}
              </SectionCard>

              {/* SECCIÓN 6: Operaciones internacionales */}
              <SectionCard icon={<Truck />} title="Operaciones internacionales">
                <div className="mb-6">
                  <p className="text-white/60 text-sm mb-2">Tipos de operaciones</p>
                  {Array.isArray(empresa.tiposOperaciones) && empresa.tiposOperaciones.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {empresa.tiposOperaciones.map((op) => (
                        <span key={op} className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-200 text-sm">
                          {op}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-white/50 italic">No especificado.</p>
                  )}
                </div>
                {Array.isArray(empresa.paisesImportacion) && empresa.paisesImportacion.length > 0 && (
                  <div className="mb-4">
                    <ListField label="Países de importación" items={empresa.paisesImportacion} />
                  </div>
                )}
                {Array.isArray(empresa.paisesExportacion) && empresa.paisesExportacion.length > 0 && (
                  <div className="mb-4">
                    <ListField label="Países de exportación" items={empresa.paisesExportacion} />
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                  <div>
                    <p className="text-white/60 text-sm mb-2">Transporte para movimientos extranjeros</p>
                    {Array.isArray(empresa.transporteExtranjero) && empresa.transporteExtranjero.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {empresa.transporteExtranjero.map((t) => (
                          <span key={t} className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-200 text-sm">
                            {t}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-white/50 italic text-sm">No especificado.</p>
                    )}
                  </div>
                  <div>
                    <p className="text-white/60 text-sm mb-2">Transporte para movimientos nacionales</p>
                    {Array.isArray(empresa.transporteNacional) && empresa.transporteNacional.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {empresa.transporteNacional.map((t) => (
                          <span key={t} className="px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-200 text-sm">
                            {t}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-white/50 italic text-sm">No especificado.</p>
                    )}
                  </div>
                </div>
              </SectionCard>

              {/* SECCIÓN 7: Logo */}
              {empresa.logo && (
                <SectionCard icon={<Camera />} title="Logo de la empresa">
                  <div className="flex justify-center">
                    <img
                      src={empresa.logo.startsWith("http") ? empresa.logo : `${API_URL}${empresa.logo}`}
                      alt="Logo de la empresa"
                      loading="lazy"
                      width="320"
                      height="192"
                      className="max-w-xs max-h-48 object-contain rounded-2xl border border-white/20"
                    />
                  </div>
                </SectionCard>
              )}

              {/* SECCIÓN 8: Reseñas y calificaciones */}
              <ResenasSection empresaId={empresa.id} esOwner={true} />
            </>
          )}
        </div>
      </Layout>

      {/* ===== MODAL DE EDICIÓN COMPLETO (Portal) ===== */}
      {modalAbierto && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalAbierto(false);
          }}
        >
          <div className="bg-[#0f172a] border border-slate-700 w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col max-h-[92vh]">
            
            {/* Cabecera fija */}
            <div className="flex justify-between items-center border-b border-slate-700 px-6 py-4 rounded-t-2xl bg-[#0f172a]">
              <div>
                <h3 className="text-xl font-bold text-yellow-400 flex items-center gap-2">
                  <Pencil className="w-5 h-5" />
                  Actualizar Información Empresarial
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Modifica los campos registrados.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="h-9 w-9 rounded-xl bg-slate-800 hover:bg-slate-700 transition flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenido scrollable */}
            <form
              onSubmit={guardarCambios}
              className="p-6 space-y-6 overflow-y-auto flex-1 custom-scrollbar"
            >
              {/* GRUPO 1: DATOS GENERALES */}
              <SectionHeaderModal icon={<Building2 size={16} />} title="1. Datos Generales de la Empresa" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputModal
                  label="Razón Social *"
                  value={datosForm.razonSocial}
                  onChange={(v) => setDatosForm({ ...datosForm, razonSocial: v })}
                />
                <InputModal
                  label="RFC *"
                  value={datosForm.rfc}
                  onChange={(v) => setDatosForm({ ...datosForm, rfc: v })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputModal
                  label="Correo Electrónico *"
                  type="email"
                  value={datosForm.correo}
                  onChange={(v) => setDatosForm({ ...datosForm, correo: v })}
                />
                <InputModal
                  label="Representante Legal *"
                  value={datosForm.representante}
                  onChange={(v) => setDatosForm({ ...datosForm, representante: v })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputModal
                  label="Sector SCIAN (Solo números, hasta 6 dígitos) *"
                  value={datosForm.sectorScian}
                  onChange={(v) => {
                    const soloNum = v.replace(/\D/g, "").slice(0, 6);
                    setDatosForm({ ...datosForm, sectorScian: soloNum });
                  }}
                  maxLength={6}
                />
                <InputModal
                  label="Página Web"
                  placeholder="https://tuempresa.com"
                  value={datosForm.paginaWeb}
                  onChange={(v) => setDatosForm({ ...datosForm, paginaWeb: v })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputModal
                  label="Estado / Ubicación *"
                  value={datosForm.estado}
                  onChange={(v) => setDatosForm({ ...datosForm, estado: v })}
                />
                <InputModal
                  label="Número de Empleados"
                  value={datosForm.empleados}
                  onChange={(v) => setDatosForm({ ...datosForm, empleados: v })}
                />
                <InputModal
                  label="Antigüedad"
                  placeholder="Ej. 8 años"
                  value={datosForm.antiguedad}
                  onChange={(v) => setDatosForm({ ...datosForm, antiguedad: v })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputModal
                  label="Volumen de Ventas Anual"
                  placeholder="Ej. $5,000,000 MXN"
                  value={datosForm.volumenVentas}
                  onChange={(v) => setDatosForm({ ...datosForm, volumenVentas: v })}
                />
                <InputModal
                  label="Ámbito de la Empresa"
                  placeholder="Ej. Nacional, Regional, Internacional"
                  value={datosForm.ambito}
                  onChange={(v) => setDatosForm({ ...datosForm, ambito: v })}
                />
              </div>

              {/* GRUPO 2: MISIÓN Y VISIÓN */}
              <SectionHeaderModal icon={<Target size={16} />} title="2. Misión y Visión" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextareaModal
                  label="Misión"
                  placeholder="Misión corporativa..."
                  value={datosForm.mision}
                  onChange={(v) => setDatosForm({ ...datosForm, mision: v })}
                />
                <TextareaModal
                  label="Visión"
                  placeholder="Visión corporativa..."
                  value={datosForm.vision}
                  onChange={(v) => setDatosForm({ ...datosForm, vision: v })}
                />
              </div>

              {/* GRUPO 3: PRODUCTOS Y SERVICIOS */}
              <SectionHeaderModal icon={<Package size={16} />} title="3. Productos y Servicios" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextareaModal
                  label="Productos (separados por comas)"
                  placeholder="Ej. Sensores IoT, Tarjetas electrónicas, Baterías de litio"
                  value={datosForm.productos}
                  onChange={(v) => setDatosForm({ ...datosForm, productos: v })}
                />
                <TextareaModal
                  label="Servicios (separados por comas)"
                  placeholder="Ej. Consultoría técnica, Ensamble industrial, Mantenimiento"
                  value={datosForm.servicios}
                  onChange={(v) => setDatosForm({ ...datosForm, servicios: v })}
                />
              </div>

              {/* GRUPO 4: ODS */}
              <SectionHeaderModal icon={<Leaf size={16} />} title="4. Objetivos de Desarrollo Sostenible (ODS)" />
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
                  Selecciona los ODS vinculados a tu empresa
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-2 bg-[#1e293b]/60 rounded-xl border border-slate-700">
                  {OPCIONES_ODS.map((nombre, idx) => {
                    const odsNum = idx + 1;
                    const seleccionado = Array.isArray(datosForm.ods) && datosForm.ods.includes(odsNum);
                    return (
                      <button
                        key={odsNum}
                        type="button"
                        onClick={() => toggleOds(odsNum)}
                        className={`flex items-center gap-2 p-2 rounded-lg text-left text-xs transition border ${
                          seleccionado
                            ? "bg-green-500/20 border-green-500/50 text-green-200 font-semibold"
                            : "bg-slate-800/40 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800"
                        }`}
                      >
                        <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold ${seleccionado ? "bg-green-500 text-slate-900" : "bg-slate-700 text-slate-300"}`}>
                          {odsNum}
                        </span>
                        <span className="truncate">{nombre}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <TextareaModal
                label="Actividades para promover los ODS (separadas por comas)"
                placeholder="Ej. Uso de energía solar en plantas, Reciclaje de polímeros, Programas de becas comunitarias"
                value={datosForm.actividadesOds}
                onChange={(v) => setDatosForm({ ...datosForm, actividadesOds: v })}
              />

              {/* GRUPO 5: SUCURSALES Y SOCIOS */}
              <SectionHeaderModal icon={<Store size={16} />} title="5. Sucursales y Socios Comerciales" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-[#1e293b]/40 rounded-xl border border-slate-700 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-white">
                    <input
                      type="checkbox"
                      checked={datosForm.tieneSucursales}
                      onChange={(e) => setDatosForm({ ...datosForm, tieneSucursales: e.target.checked })}
                      className="w-4 h-4 rounded text-yellow-400 focus:ring-yellow-400/40 bg-slate-800 border-slate-600"
                    />
                    ¿Tiene sucursales?
                  </label>
                  {datosForm.tieneSucursales && (
                    <InputModal
                      label="Estados / Ciudades con sucursales (por comas)"
                      placeholder="Ej. Querétaro, Jalisco, Nuevo León"
                      value={datosForm.sucursales}
                      onChange={(v) => setDatosForm({ ...datosForm, sucursales: v })}
                    />
                  )}
                </div>

                <div className="p-3 bg-[#1e293b]/40 rounded-xl border border-slate-700 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-white">
                    <input
                      type="checkbox"
                      checked={datosForm.tieneSocios}
                      onChange={(e) => setDatosForm({ ...datosForm, tieneSocios: e.target.checked })}
                      className="w-4 h-4 rounded text-yellow-400 focus:ring-yellow-400/40 bg-slate-800 border-slate-600"
                    />
                    ¿Tiene socios comerciales principales?
                  </label>
                  {datosForm.tieneSocios && (
                    <InputModal
                      label="Principales socios comerciales (por comas)"
                      placeholder="Ej. TechCorp, Global Logix, AutoParts MX"
                      value={datosForm.socios}
                      onChange={(v) => setDatosForm({ ...datosForm, socios: v })}
                    />
                  )}
                </div>
              </div>

              {/* GRUPO 6: OPERACIONES INTERNACIONALES */}
              <SectionHeaderModal icon={<Truck size={16} />} title="6. Operaciones Internacionales" />
              <InputModal
                label="Tipos de Operaciones (separadas por comas)"
                placeholder="Ej. Importación, Exportación, Maquila, Distribución"
                value={datosForm.tiposOperaciones}
                onChange={(v) => setDatosForm({ ...datosForm, tiposOperaciones: v })}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputModal
                  label="Países de Importación (por comas)"
                  placeholder="Ej. Estados Unidos, Alemania, China"
                  value={datosForm.paisesImportacion}
                  onChange={(v) => setDatosForm({ ...datosForm, paisesImportacion: v })}
                />
                <InputModal
                  label="Países de Exportación (por comas)"
                  placeholder="Ej. Canadá, Colombia, España"
                  value={datosForm.paisesExportacion}
                  onChange={(v) => setDatosForm({ ...datosForm, paisesExportacion: v })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputModal
                  label="Transporte para movimientos extranjeros (por comas)"
                  placeholder="Ej. Marítimo, Aéreo, Terrestre internacional"
                  value={datosForm.transporteExtranjero}
                  onChange={(v) => setDatosForm({ ...datosForm, transporteExtranjero: v })}
                />
                <InputModal
                  label="Transporte para movimientos nacionales (por comas)"
                  placeholder="Ej. Terrestre FTL, Paquetería LTL, Ferroviario"
                  value={datosForm.transporteNacional}
                  onChange={(v) => setDatosForm({ ...datosForm, transporteNacional: v })}
                />
              </div>
            </form>

            {/* Botones fijos abajo */}
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-700 rounded-b-2xl bg-[#0f172a]">
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 rounded-xl text-sm font-medium text-white transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={guardarCambios}
                disabled={guardando}
                className="px-5 py-2.5 bg-yellow-400 hover:bg-yellow-300 disabled:opacity-60 text-slate-900 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition shadow-lg"
              >
                {guardando ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Guardar Cambios
                  </>
                )}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

// ==========================================
// COMPONENTES UI REUTILIZABLES
// ==========================================
function SectionCard({ icon, title, children }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-[#071326]/85 backdrop-blur-xl p-6 md:p-8 shadow-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="text-yellow-400">{icon}</div>
        <h2 className="text-xl font-bold text-white uppercase tracking-wider">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

function SectionHeaderModal({ icon, title }) {
  return (
    <div className="flex items-center gap-2 pt-2 pb-1 border-b border-slate-700/80">
      <span className="text-yellow-400">{icon}</span>
      <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">
        {title}
      </h4>
    </div>
  );
}

function Field({ label, value, icon, multiline = false }) {
  const displayValue = value && String(value).trim() ? String(value) : "—";
  const isEmpty = !value || !String(value).trim();
  return (
    <div>
      <p className="text-white/60 text-xs uppercase tracking-wider mb-1 flex items-center gap-1">
        {icon}
        {label}
      </p>
      <p className={`text-white ${multiline ? "" : "truncate"} ${isEmpty ? "text-white/40 italic" : ""}`}>
        {displayValue}
      </p>
    </div>
  );
}

function ListField({ label, items }) {
  const validItems = Array.isArray(items)
    ? items.filter((i) => i && String(i).trim())
    : [];
  return (
    <div>
      <p className="text-white/60 text-xs uppercase tracking-wider mb-2">{label}</p>
      {validItems.length > 0 ? (
        <ul className="space-y-1">
          {validItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-white/90">
              <span className="text-yellow-400 mt-1">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-white/40 italic">Sin datos registrados.</p>
      )}
    </div>
  );
}

function InputModal({ label, value, onChange, placeholder = "", type = "text", maxLength }) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        maxLength={maxLength}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#1e293b] border border-slate-600 rounded-xl p-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:border-yellow-400 transition"
      />
    </div>
  );
}

function TextareaModal({ label, value, onChange, placeholder = "", rows = 2 }) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">
        {label}
      </label>
      <textarea
        placeholder={placeholder}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="w-full bg-[#1e293b] border border-slate-600 rounded-xl p-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:border-yellow-400 transition resize-none"
      />
    </div>
  );
}