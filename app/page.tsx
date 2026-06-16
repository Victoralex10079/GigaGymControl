"use client";
export const dynamic = 'force-dynamic';

import { obtenerMetricasDashboard, obtenerUltimosAccesos, registrarAccesoSocio } from './actions';
import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  LayoutDashboard,
  Fingerprint,
  Terminal,
  Users,
  DollarSign,
  Clock,
  CheckCircle2,
  XCircle,
  Play,
  Delete,
  Search,
  ArrowRight,
  Database,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { Client } from 'undici-types';

// Estados para las tarjetas de KPI
const [metricas, setMetricas] = useState<any>({ sociosActivos: 0, ingresosTotales: 0, accesosHoy: 0 });

// Estado para la tabla de últimos accesos
const [ultimosAccesos, setUltimosAccesos] = useState<any[]>([]);

// Estado para controlar la respuesta visual del Checador
const [resultadoChecador, setResultadoChecador] = useState<any>({ exito: null, mensaje: "" });

// Función que manda llamar los Server Actions de SQL
const cargarDatosBaseDatos = async () => {
  const dataMetricas = await obtenerMetricasDashboard();
  const dataAccesos = await obtenerUltimosAccesos();

  setMetricas(dataMetricas);
  setUltimosAccesos(dataAccesos);
};

// Se ejecuta una sola vez al cargar la página
useEffect(() => {
  cargarDatosBaseDatos();
}, []);

const handleChecadorSubmit = async (idSocioIntroducido: number) => {
  // 1. Ejecuta el Server Action que contiene el INSERT INTO accesos
  const respuesta = await registrarAccesoSocio(idSocioIntroducido);

  // 2. Pintamos la respuesta en la tarjeta del lado derecho (Verde o Rojo)
  setResultadoChecador({
    exito: respuesta.exito,
    mensaje: respuesta.mensaje
  });

  // Volvemos a sincronizar las métricas y la tabla 
  // para que el nuevo acceso aparezca reflejado inmediatamente en el dashboard
  await cargarDatosBaseDatos();
};

// ==========================================
// TIPOS Y ESTRUCTURAS DE DATOS MOCK
// ==========================================

interface Socio {
  id: string;
  nombre: string;
  membresia: 'VIP' | 'Premium' | 'Estándar';
  estado: 'Activo' | 'Inactivo' | 'Vencido';
  fotoUrl?: string;
}

interface Acceso {
  id: string;
  socioId: string;
  nombre: string;
  membresia: string;
  hora: string;
  permitido: boolean;
  motivo?: string;
}

// Socios registrados para el simulador
const SOCIOS_DB: Record<string, Socio> = {
  "101": { id: "101", nombre: "Carlos Mendoza", membresia: "VIP", estado: "Activo" },
  "202": { id: "202", nombre: "Valeria Gomez", membresia: "Premium", estado: "Vencido" },
  "303": { id: "303", nombre: "Jorge Ramires", membresia: "Estándar", estado: "Inactivo" },
  "404": { id: "404", nombre: "Sofia Castillos", membresia: "VIP", estado: "Activo" },
};

// Historial inicial de accesos
const HISTORIAL_INICIAL: Acceso[] = [
  { id: "ACC-902", socioId: "101", nombre: "Carlos Mendoza", membresia: "VIP", hora: "20:15", permitido: true },
  { id: "ACC-901", socioId: "202", nombre: "Valeria Gomez", membresia: "Premium", hora: "19:40", permitido: false, motivo: "Membresía Vencida" },
  { id: "ACC-900", socioId: "404", nombre: "Sofia Castillos", membresia: "VIP", hora: "18:22", permitido: true },
  { id: "ACC-899", socioId: "105", nombre: "Andrés Silva", membresia: "Estándar", hora: "17:05", permitido: true },
  { id: "ACC-898", socioId: "303", nombre: "Jorge Ramires", membresia: "Estándar", hora: "16:15", permitido: false, motivo: "Socio Inactivo" }
];

export default function GigaGymControl() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'checador' | 'sql'>('dashboard');

  // Estado para el simulador de checador
  const [inputID, setInputID] = useState<string>('');
  const [lastCheck, setLastCheck] = useState<{
    status: 'idle' | 'success' | 'error';
    socio?: Socio;
    errorMsg?: string;
    checkTime?: string;
  }>({ status: 'idle' });

  // Lista dinámica de accesos (se actualiza al registrar en el checador)
  const [historialAccesos, setHistorialAccesos] = useState<Acceso[]>(HISTORIAL_INICIAL);

  // Estado para la consola SQL
  const [sqlQuery, setSqlQuery] = useState<string>("SELECT * FROM socios WHERE estado = 'Activo';");
  const [isExecutingSql, setIsExecutingSql] = useState<boolean>(false);
  const [sqlResults, setSqlResults] = useState<any[] | null>(null);

  // Manejar teclado numérico en pantalla
  const handleKeyPress = (num: string) => {
    if (inputID.length < 6) {
      setInputID(prev => prev + num);
    }
  };

  const handleBackspace = () => {
    setInputID(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    setInputID('');
  };

  // Simular registro de entrada
  const handleCheckAccess = (idToCheck: string) => {
    const targetId = idToCheck.trim();
    if (!targetId) return;

    const timeString = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    const socio = SOCIOS_DB[targetId];

    if (socio) {
      if (socio.estado === 'Activo') {
        setLastCheck({
          status: 'success',
          socio,
          checkTime: timeString
        });
        // Agregar al historial del dashboard
        const newAcceso: Acceso = {
          id: `ACC-${Math.floor(100 + Math.random() * 900)}`,
          socioId: socio.id,
          nombre: socio.nombre,
          membresia: socio.membresia,
          hora: timeString,
          permitido: true
        };
        setHistorialAccesos(prev => [newAcceso, ...prev.slice(0, 4)]);
      } else {
        const errorReason = socio.estado === 'Vencido' ? 'Membresía Vencida' : 'Socio Inactivo';
        setLastCheck({
          status: 'error',
          socio,
          errorMsg: errorReason,
          checkTime: timeString
        });
        // Agregar registro fallido al historial
        const newAcceso: Acceso = {
          id: `ACC-${Math.floor(100 + Math.random() * 900)}`,
          socioId: socio.id,
          nombre: socio.nombre,
          membresia: socio.membresia,
          hora: timeString,
          permitido: false,
          motivo: errorReason
        };
        setHistorialAccesos(prev => [newAcceso, ...prev.slice(0, 4)]);
      }
    } else {
      // Socio no encontrado
      setLastCheck({
        status: 'error',
        errorMsg: 'Socio no registrado',
        checkTime: timeString
      });
      // Agregar registro fallido al historial
      const newAcceso: Acceso = {
        id: `ACC-${Math.floor(100 + Math.random() * 900)}`,
        socioId: targetId,
        nombre: `Desconocido (ID: ${targetId})`,
        membresia: 'N/A',
        hora: timeString,
        permitido: false,
        motivo: 'Socio no registrado'
      };
      setHistorialAccesos(prev => [newAcceso, ...prev.slice(0, 4)]);
    }

    setInputID('');
  };

  // Simular la ejecución de la consulta SQL
  const handleExecuteSql = () => {
    setIsExecutingSql(true);
    setSqlResults(null);

    // Simular un pequeño retardo de red/procesamiento
    setTimeout(() => {
      setIsExecutingSql(false);
      // Datos estáticos estructurados en formato relacional
      setSqlResults([
        { socio_id: 101, nombre: "Carlos Mendoza", tipo_membresia: "VIP", estado: "Activo", fecha_registro: "2025-01-15", ultimo_acceso: "Hoy 20:15" },
        { socio_id: 102, nombre: "Mariana Rojas", tipo_membresia: "Premium", estado: "Activo", fecha_registro: "2025-02-10", ultimo_acceso: "Ayer 18:30" },
        { socio_id: 105, nombre: "Andrés Silva", tipo_membresia: "Estándar", estado: "Activo", fecha_registro: "2025-03-05", ultimo_acceso: "Hoy 17:05" },
        { socio_id: 109, nombre: "Diana Peralta", tipo_membresia: "Premium", estado: "Activo", fecha_registro: "2025-04-12", ultimo_acceso: "Hace 2 días" },
        { socio_id: 404, nombre: "Sofia Castillos", tipo_membresia: "VIP", estado: "Activo", fecha_registro: "2025-05-20", ultimo_acceso: "Hoy 18:22" }
      ]);
    }, 600);
  };

  return (
    <div className="flex h-screen bg-[#0F0F11] text-gray-100 font-sans overflow-hidden">

      {/* ==========================================
          1. SIDEBAR DE NAVEGACIÓN
          ========================================== */}
      <aside className="w-72 bg-[#16161A] border-r border-[#26262B] flex flex-col justify-between shrink-0">
        <div>
          {/* Header del Logo */}
          <div className="p-6 border-b border-[#26262B] flex items-center space-x-3">
            <div className="bg-red-600 p-2 rounded-lg text-white shadow-lg shadow-red-600/30">
              <Dumbbell className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h1 className="font-extrabold text-xl tracking-tight text-white flex items-center">
                GIGAGYM<span className="text-red-500 ml-1">Control</span>
              </h1>
              <p className="text-[10px] text-gray-400 font-mono tracking-wider uppercase">SQL Relational Sandbox</p>
            </div>
          </div>

          {/* Menú de pestañas */}
          <nav className="p-4 space-y-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === 'dashboard'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                : 'text-gray-400 hover:text-white hover:bg-[#1E1E24]'
                }`}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>Dashboard de Métricas</span>
            </button>

            <button
              onClick={() => setActiveTab('checador')}
              className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === 'checador'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                : 'text-gray-400 hover:text-white hover:bg-[#1E1E24]'
                }`}
            >
              <Fingerprint className="h-5 w-5" />
              <span>Simulador de Checador</span>
            </button>

            <button
              onClick={() => setActiveTab('sql')}
              className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === 'sql'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                : 'text-gray-400 hover:text-white hover:bg-[#1E1E24]'
                }`}
            >
              <Terminal className="h-5 w-5" />
              <span>Consola SQL Viva</span>
            </button>
          </nav>
        </div>

        {/* Footer del Sidebar */}
        <div className="p-4 border-t border-[#26262B] bg-[#121215] text-[11px] text-gray-500 font-mono space-y-1">
          <div className="flex items-center space-x-2">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-ping"></span>
            <span className="text-gray-300">Conexión local activa</span>
          </div>
          <p>DB: gigagym_prod_db</p>
          <p>Schema: public</p>
        </div>
      </aside>

      {/* ==========================================
          CONTENEDOR DE VISTA PRINCIPAL
          ========================================== */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#0F0F11] overflow-y-auto">

        {/* Header Superior Fijo de la Ventana */}
        <header className="h-20 bg-[#16161A]/80 backdrop-blur-md border-b border-[#26262B] px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center space-x-3">
            <span className="text-xs uppercase tracking-widest font-mono text-red-500 font-bold bg-red-950/40 px-2.5 py-1 rounded-md border border-red-900/30">
              {activeTab === 'dashboard' ? 'Métricas' : activeTab === 'checador' ? 'Checador' : 'Entorno SQL'}
            </span>
            <h2 className="text-lg font-bold text-white">
              {activeTab === 'dashboard' && 'Panel de Rendimiento General'}
              {activeTab === 'checador' && 'Control de Acceso en Recepción'}
              {activeTab === 'sql' && 'Consola de Consultas PostgreSQL'}
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden lg:flex items-center space-x-2 text-xs text-gray-400 font-mono bg-[#1E1E24] px-3.5 py-2 rounded-lg border border-[#2E2E35]">
              <span className="text-gray-500">Servidor:</span>
              <span className="text-white">localhost:5432</span>
            </div>
          </div>
        </header>

        {/* Contenido Dinámico de la Pestaña Activa */}
        <div className="p-8 flex-1">

          {/* ==========================================
              VISTA 1: DASHBOARD DE MÉTRICAS
              ========================================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fadeIn">

              {/* Tarjetas KPI */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* KPI: Socios Activos */}
                <div className="bg-[#16161A] border border-[#26262B] rounded-2xl p-6 relative overflow-hidden group hover:border-red-500/30 transition-all duration-300">
                  <div className="absolute top-0 right-0 p-6 opacity-5 text-white group-hover:scale-110 transition-transform duration-300">
                    <Users className="h-24 w-24" />
                  </div>
                  <div className="flex justify-between items-start">
                    <span className="text-gray-400 font-medium text-sm">Socios Activos</span>
                    <div className="bg-[#1E1E24] p-2 rounded-xl border border-[#2E2E35] text-red-500">
                      <Users className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-4xl font-extrabold text-white tracking-tight">1,248</span>
                    <div className="mt-2 flex items-center space-x-1.5 text-xs text-green-500">
                      <span>+8.4%</span>
                      <span className="text-gray-500">este mes</span>
                    </div>
                  </div>
                </div>

                {/* KPI: Ingresos del Mes */}
                <div className="bg-[#16161A] border border-[#26262B] rounded-2xl p-6 relative overflow-hidden group hover:border-red-500/30 transition-all duration-300">
                  <div className="absolute top-0 right-0 p-6 opacity-5 text-white group-hover:scale-110 transition-transform duration-300">
                    <DollarSign className="h-24 w-24" />
                  </div>
                  <div className="flex justify-between items-start">
                    <span className="text-gray-400 font-medium text-sm">Ingresos del Mes</span>
                    <div className="bg-[#1E1E24] p-2 rounded-xl border border-[#2E2E35] text-green-500">
                      <DollarSign className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-4xl font-extrabold text-white tracking-tight">$42,350</span>
                    <div className="mt-2 flex items-center space-x-1.5 text-xs text-green-500">
                      <span>+12.1%</span>
                      <span className="text-gray-500">vs mes anterior</span>
                    </div>
                  </div>
                </div>

                {/* KPI: Accesos Hoy */}
                <div className="bg-[#16161A] border border-[#26262B] rounded-2xl p-6 relative overflow-hidden group hover:border-red-500/30 transition-all duration-300">
                  <div className="absolute top-0 right-0 p-6 opacity-5 text-white group-hover:scale-110 transition-transform duration-300">
                    <Clock className="h-24 w-24" />
                  </div>
                  <div className="flex justify-between items-start">
                    <span className="text-gray-400 font-medium text-sm">Accesos Registrados Hoy</span>
                    <div className="bg-[#1E1E24] p-2 rounded-xl border border-[#2E2E35] text-blue-500">
                      <Clock className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-4xl font-extrabold text-white tracking-tight">342</span>
                    <div className="mt-2 flex items-center space-x-1.5 text-xs text-red-500">
                      <span>Pico de afluencia:</span>
                      <span className="text-gray-300">19:00 - 20:00 hs</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Sección de Gráficos y Tablas Recientes */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

                {/* Afluencia por Hora (Gráfico de Barras Vertical) */}
                <div className="lg:col-span-2 bg-[#16161A] border border-[#26262B] rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white mb-1">Afluencia por Hora</h3>
                    <p className="text-xs text-gray-400 mb-6">Promedio de registros de acceso durante el día</p>
                  </div>

                  {/* Simulador de gráfico de barras */}
                  <div className="h-64 flex items-end justify-between px-2 pt-4 relative">
                    {/* Gridlines */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
                      <div className="border-b border-gray-400 w-full h-0"></div>
                      <div className="border-b border-gray-400 w-full h-0"></div>
                      <div className="border-b border-gray-400 w-full h-0"></div>
                      <div className="border-b border-gray-400 w-full h-0"></div>
                    </div>

                    {[
                      { hora: "06h", pct: 35, valor: 45 },
                      { hora: "08h", pct: 75, valor: 98 },
                      { hora: "10h", pct: 45, valor: 58 },
                      { hora: "12h", pct: 30, valor: 39 },
                      { hora: "14h", pct: 25, valor: 32 },
                      { hora: "16h", pct: 55, valor: 72 },
                      { hora: "18h", pct: 85, valor: 110 },
                      { hora: "20h", pct: 95, valor: 124 },
                      { hora: "22h", pct: 40, valor: 52 }
                    ].map((item, index) => (
                      <div key={index} className="flex flex-col items-center flex-1 group z-10">
                        {/* Tooltip de valor */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-[10px] py-1 px-2 rounded-md absolute -translate-y-12 shadow-lg border border-[#2E2E35] font-mono pointer-events-none duration-200">
                          {item.valor} accesos
                        </div>
                        {/* Barra */}
                        <div
                          style={{ height: `${item.pct}%` }}
                          className="w-8 bg-gradient-to-t from-red-600 to-red-500 hover:to-red-400 rounded-t-md transition-all duration-500 cursor-pointer shadow-[0_0_15px_rgba(239,68,68,0.1)] group-hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                        ></div>
                        {/* Etiqueta */}
                        <span className="text-[10px] text-gray-500 font-mono mt-3">{item.hora}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tabla de los Últimos 5 Accesos */}
                <div className="lg:col-span-3 bg-[#16161A] border border-[#26262B] rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h3 className="text-base font-bold text-white mb-1">Últimos Accesos Registrados</h3>
                        <p className="text-xs text-gray-400">Monitoreo en tiempo real de entradas</p>
                      </div>

                      <button
                        onClick={() => setActiveTab('checador')}
                        className="text-xs font-semibold text-red-500 hover:text-red-400 flex items-center space-x-1 transition-colors group"
                      >
                        <span>Ir al simulador</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#26262B] text-gray-400 text-xs font-mono pb-2">
                            <th className="pb-3 font-semibold uppercase tracking-wider">ID Socio</th>
                            <th className="pb-3 font-semibold uppercase tracking-wider">Nombre</th>
                            <th className="pb-3 font-semibold uppercase tracking-wider">Membresía</th>
                            <th className="pb-3 font-semibold uppercase tracking-wider">Hora</th>
                            <th className="pb-3 font-semibold uppercase tracking-wider text-right">Estado</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#26262B]/50">
                          {historialAccesos.map((acceso, idx) => (
                            <tr key={idx} className="group hover:bg-[#1E1E24]/30 transition-colors">
                              <td className="py-3.5 font-mono text-gray-300 font-semibold">{acceso.socioId}</td>
                              <td className="py-3.5 text-white font-medium">{acceso.nombre}</td>
                              <td className="py-3.5">
                                <span className="text-xs text-gray-400 bg-[#1E1E24] border border-[#2E2E35] px-2 py-0.5 rounded">
                                  {acceso.membresia}
                                </span>
                              </td>
                              <td className="py-3.5 font-mono text-xs text-gray-400">{acceso.hora}</td>
                              <td className="py-3.5 text-right">
                                {acceso.permitido ? (
                                  <span className="inline-flex items-center space-x-1 text-xs text-green-400 bg-green-500/10 border border-green-500/20 px-2.5 py-1 rounded-full font-semibold">
                                    <span className="h-1.5 w-1.5 rounded-full bg-green-400"></span>
                                    <span>Permitido</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center space-x-1 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-full font-semibold group relative cursor-help">
                                    <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse"></span>
                                    <span>Denegado</span>
                                    {/* Tooltip de motivo */}
                                    {acceso.motivo && (
                                      <span className="absolute bottom-full right-1/2 translate-x-1/2 mb-2 w-max bg-black text-gray-200 text-[10px] py-1 px-2 rounded-md border border-[#2E2E35] opacity-0 group-hover:opacity-100 transition-opacity font-mono pointer-events-none">
                                        {acceso.motivo}
                                      </span>
                                    )}
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ==========================================
              VISTA 2: SIMULADOR DE CHECADOR
              ========================================== */}
          {activeTab === 'checador' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-5xl mx-auto animate-fadeIn">

              {/* LADO IZQUIERDO: FORMULARIO Y TECLADO NUMÉRICO */}
              <div className="lg:col-span-7 bg-[#16161A] border border-[#26262B] rounded-3xl p-8 flex flex-col items-center">

                <div className="w-full text-center mb-6">
                  <h3 className="text-lg font-bold text-white">Ingreso de Credenciales</h3>
                  <p className="text-xs text-gray-400">Digite su ID de socio para validar el acceso al recinto</p>
                </div>

                {/* Input Grande de Pantalla */}
                <div className="w-full mb-8 relative">
                  <input
                    type="text"
                    value={inputID}
                    readOnly
                    placeholder="DIGITE SU ID"
                    className="w-full bg-[#0F0F11] border-2 border-[#26262B] focus:border-red-600 outline-none text-center font-mono text-3xl font-extrabold py-5 rounded-2xl tracking-widest text-white placeholder-gray-700 transition-colors shadow-inner"
                  />
                  {inputID && (
                    <button
                      onClick={handleClear}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-gray-500 hover:text-red-500 bg-[#1E1E24] border border-[#2E2E35] px-2.5 py-1 rounded"
                    >
                      Limpiar
                    </button>
                  )}
                </div>

                {/* Teclado Numérico Visual */}
                <div className="grid grid-cols-3 gap-3 w-full max-w-[340px] mb-8">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                    <button
                      key={num}
                      onClick={() => handleKeyPress(num)}
                      className="bg-[#1E1E24] hover:bg-red-600/10 border border-[#2E2E35] hover:border-red-500/40 text-white font-extrabold text-xl py-4.5 rounded-2xl active:scale-95 transition-all duration-150 shadow-sm font-mono"
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    onClick={handleBackspace}
                    className="bg-[#1E1E24] hover:bg-red-600/10 border border-[#2E2E35] text-red-500 flex items-center justify-center py-4.5 rounded-2xl active:scale-95 transition-all duration-150"
                  >
                    <Delete className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleKeyPress("0")}
                    className="bg-[#1E1E24] hover:bg-red-600/10 border border-[#2E2E35] text-white font-extrabold text-xl py-4.5 rounded-2xl active:scale-95 transition-all duration-150 font-mono"
                  >
                    0
                  </button>
                  <button
                    onClick={handleClear}
                    className="bg-[#1E1E24] hover:bg-red-600/10 border border-[#2E2E35] text-gray-400 font-bold text-xs py-4.5 rounded-2xl active:scale-95 transition-all duration-150 font-mono"
                  >
                    CLR
                  </button>
                </div>

                {/* Botón de Registro Prominente */}
                <button
                  onClick={() => handleCheckAccess(inputID)}
                  disabled={!inputID}
                  className="w-full bg-red-600 hover:bg-red-500 disabled:bg-gray-800 disabled:text-gray-500 text-white font-extrabold text-base tracking-wider py-4.5 rounded-2xl active:scale-[0.98] transition-all duration-150 shadow-lg shadow-red-600/20 uppercase"
                >
                  Registrar Entrada
                </button>

                {/* IDs de Prueba Rápida */}
                <div className="mt-8 pt-6 border-t border-[#26262B] w-full text-center">
                  <span className="text-[10px] text-gray-500 font-mono uppercase block mb-3">IDs de Prueba (Haz clic para cargar)</span>
                  <div className="flex flex-wrap gap-2.5 justify-center">
                    <button
                      onClick={() => { setInputID("101"); handleCheckAccess("101"); }}
                      className="text-xs bg-[#1E1E24] hover:bg-[#2E2E35] border border-green-500/20 text-green-400 font-mono py-1.5 px-3 rounded-lg transition-colors"
                    >
                      101 (Activo)
                    </button>
                    <button
                      onClick={() => { setInputID("202"); handleCheckAccess("202"); }}
                      className="text-xs bg-[#1E1E24] hover:bg-[#2E2E35] border border-yellow-500/20 text-yellow-400 font-mono py-1.5 px-3 rounded-lg transition-colors"
                    >
                      202 (Vencido)
                    </button>
                    <button
                      onClick={() => { setInputID("303"); handleCheckAccess("303"); }}
                      className="text-xs bg-[#1E1E24] hover:bg-[#2E2E35] border border-red-500/20 text-red-400 font-mono py-1.5 px-3 rounded-lg transition-colors"
                    >
                      303 (Inactivo)
                    </button>
                    <button
                      onClick={() => { setInputID("999"); handleCheckAccess("999"); }}
                      className="text-xs bg-[#1E1E24] hover:bg-[#2E2E35] border border-gray-500/20 text-gray-400 font-mono py-1.5 px-3 rounded-lg transition-colors"
                    >
                      999 (No Registrado)
                    </button>
                  </div>
                </div>

              </div>

              {/* LADO DERECHO: RESPUESTA DE ESTADO DE ACCESO */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="bg-[#16161A] border border-[#26262B] rounded-3xl p-8 flex-1 flex flex-col justify-center items-center text-center min-h-[400px] relative overflow-hidden">

                  {/* Estado Neutral: Esperando ID */}
                  {lastCheck.status === 'idle' && (
                    <div className="space-y-4 animate-fadeIn">
                      <div className="bg-[#1E1E24] p-6 rounded-full border-2 border-dashed border-[#2E2E35] text-gray-500 mx-auto w-max mb-2">
                        <Fingerprint className="h-16 w-16" />
                      </div>
                      <h4 className="text-xl font-bold text-white">Checador Listo</h4>
                      <p className="text-sm text-gray-400 max-w-xs mx-auto leading-relaxed">
                        Coloque su tarjeta de acceso o digite su número de identificación de socio.
                      </p>
                    </div>
                  )}

                  {/* Estado Exitoso: Acceso Permitido */}
                  {lastCheck.status === 'success' && lastCheck.socio && (
                    <div className="space-y-6 w-full animate-scaleUp">
                      {/* Fondo decorativo verde brillante */}
                      <div className="absolute top-0 inset-x-0 h-2 bg-green-500"></div>
                      <div className="absolute -top-20 -right-20 w-44 h-44 bg-green-500/5 rounded-full blur-2xl"></div>

                      <div className="bg-green-500/10 p-5 rounded-full border border-green-500/20 text-green-400 mx-auto w-max shadow-[0_0_30px_rgba(34,197,94,0.08)]">
                        <CheckCircle2 className="h-16 w-16" />
                      </div>

                      <div className="space-y-2">
                        <span className="text-xs uppercase tracking-widest font-mono text-green-500 font-extrabold bg-green-500/10 px-3 py-1 rounded-md border border-green-500/20">
                          Acceso Autorizado
                        </span>
                        <h4 className="text-2xl font-extrabold text-white mt-3">{lastCheck.socio.nombre}</h4>
                        <p className="text-xs text-gray-400 font-mono">ID: {lastCheck.socio.id}</p>
                      </div>

                      {/* Datos de Membresía */}
                      <div className="bg-[#1E1E24]/60 border border-[#2E2E35] rounded-2xl p-4.5 text-left grid grid-cols-2 gap-4 max-w-sm mx-auto">
                        <div>
                          <span className="text-[10px] uppercase font-mono text-gray-500 block">Plan</span>
                          <span className="text-sm font-bold text-white flex items-center space-x-1.5 mt-0.5">
                            <span className="h-2 w-2 rounded-full bg-red-500"></span>
                            <span>{lastCheck.socio.membresia}</span>
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-mono text-gray-500 block">Estado de Cuenta</span>
                          <span className="text-sm font-bold text-green-400 mt-0.5 block">Al corriente</span>
                        </div>
                        <div className="col-span-2 border-t border-[#26262B] pt-3 flex justify-between items-center text-xs">
                          <span className="text-gray-500 font-mono">Registro:</span>
                          <span className="text-gray-300 font-mono font-semibold">{lastCheck.checkTime}</span>
                        </div>
                      </div>

                      <p className="text-xs text-green-500 font-mono">¡Bienvenido! Que tengas un excelente entrenamiento.</p>
                    </div>
                  )}

                  {/* Estado Fallido: Acceso Denegado */}
                  {lastCheck.status === 'error' && (
                    <div className="space-y-6 w-full animate-scaleUp">
                      {/* Fondo decorativo rojo brillante */}
                      <div className="absolute top-0 inset-x-0 h-2 bg-red-600"></div>
                      <div className="absolute -top-20 -right-20 w-44 h-44 bg-red-500/5 rounded-full blur-2xl"></div>

                      <div className="bg-red-500/10 p-5 rounded-full border border-red-500/20 text-red-500 mx-auto w-max shadow-[0_0_30px_rgba(239,68,68,0.08)]">
                        <XCircle className="h-16 w-16" />
                      </div>

                      <div className="space-y-2">
                        <span className="text-xs uppercase tracking-widest font-mono text-red-500 font-extrabold bg-red-500/10 px-3 py-1 rounded-md border border-red-500/20">
                          Acceso Denegado
                        </span>
                        {lastCheck.socio ? (
                          <>
                            <h4 className="text-2xl font-extrabold text-white mt-3">{lastCheck.socio.nombre}</h4>
                            <p className="text-xs text-gray-400 font-mono">ID: {lastCheck.socio.id}</p>
                          </>
                        ) : (
                          <h4 className="text-2xl font-extrabold text-white mt-3">Credencial Inválida</h4>
                        )}
                      </div>

                      {/* Motivo de Rechazo */}
                      <div className="bg-[#1E1E24]/60 border border-red-500/20 rounded-2xl p-4.5 max-w-sm mx-auto text-center space-y-1">
                        <span className="text-[10px] uppercase font-mono text-red-400 block font-bold">Motivo de Rechazo</span>
                        <span className="text-sm font-extrabold text-white flex items-center justify-center space-x-1.5">
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                          <span>{lastCheck.errorMsg}</span>
                        </span>
                      </div>

                      <p className="text-xs text-gray-500 font-mono max-w-xs mx-auto leading-relaxed">
                        Por favor, acuda a la recepción principal para regularizar su estado o consultar dudas sobre su suscripción.
                      </p>
                    </div>
                  )}

                </div>
              </div>

            </div>
          )}

          {/* ==========================================
              VISTA 3: CONSOLA SQL VIVA
              ========================================== */}
          {activeTab === 'sql' && (
            <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">

              {/* Contenedor Principal Consola */}
              <div className="bg-[#16161A] border border-[#26262B] rounded-2xl overflow-hidden shadow-2xl">

                {/* Header de la consola (Estilo IDE) */}
                <div className="bg-[#121215] border-b border-[#26262B] px-5 py-3.5 flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    {/* Botones de ventana macOS style */}
                    <div className="flex space-x-1.5">
                      <span className="h-3 w-3 rounded-full bg-red-500/40"></span>
                      <span className="h-3 w-3 rounded-full bg-yellow-500/40"></span>
                      <span className="h-3 w-3 rounded-full bg-green-500/40"></span>
                    </div>
                    <span className="h-4 w-px bg-[#26262B] mx-2"></span>
                    <div className="flex items-center space-x-2 text-xs font-mono text-gray-400">
                      <Database className="h-3.5 w-3.5 text-red-500" />
                      <span>practicas_socios.sql</span>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-gray-500">
                    PostgreSQL 15.2
                  </div>
                </div>

                {/* Área del Editor de Código */}
                <div className="relative flex">
                  {/* Números de Línea */}
                  <div className="bg-[#121215]/50 border-r border-[#26262B]/50 px-4 py-6 text-right font-mono text-sm text-gray-600 select-none w-14 leading-relaxed shrink-0">
                    <div>1</div>
                    <div>2</div>
                    <div>3</div>
                  </div>

                  {/* Textarea del Editor */}
                  <textarea
                    value={sqlQuery}
                    onChange={(e) => setSqlQuery(e.target.value)}
                    className="w-full bg-[#121215] text-emerald-400 font-mono text-sm leading-relaxed p-6 h-36 outline-none resize-none focus:ring-0"
                    style={{ caretColor: '#EF4444' }}
                    placeholder="Escriba su consulta SQL aquí..."
                  />

                  {/* Botón de Ejecutar flotante abajo a la derecha */}
                  <div className="absolute bottom-4 right-4">
                    <button
                      onClick={handleExecuteSql}
                      disabled={isExecutingSql}
                      className="bg-red-600 hover:bg-red-500 disabled:bg-gray-800 text-white font-extrabold text-xs tracking-wider uppercase py-2.5 px-5 rounded-xl flex items-center space-x-2 transition-all shadow-lg shadow-red-600/10 hover:shadow-red-600/20 active:scale-95"
                    >
                      {isExecutingSql ? (
                        <>
                          <span className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                          <span>Ejecutando...</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 fill-white text-white" />
                          <span>Ejecutar Query</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </div>

              {/* Contenedor de Resultados */}
              <div className="bg-[#16161A] border border-[#26262B] rounded-2xl overflow-hidden">
                <div className="px-6 py-4.5 border-b border-[#26262B] bg-[#121215] flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500"></span>
                    <span>Resultados de la Consulta</span>
                  </h4>
                  {sqlResults && (
                    <span className="text-[11px] font-mono text-gray-400">
                      {sqlResults.length} filas devueltas (0.015s)
                    </span>
                  )}
                </div>

                <div className="p-6">
                  {/* Caso sin ejecutar o vacío */}
                  {!sqlResults && !isExecutingSql && (
                    <div className="text-center py-16 text-gray-500 space-y-3">
                      <div className="bg-[#121215] p-4 rounded-full border border-[#26262B] mx-auto w-max">
                        <Database className="h-8 w-8 text-gray-600" />
                      </div>
                      <h5 className="font-bold text-white text-sm">Sin datos para mostrar</h5>
                      <p className="text-xs text-gray-400 max-w-xs mx-auto">
                        Presione el botón "Ejecutar Query" para consultar la base de datos simulada de socios.
                      </p>
                    </div>
                  )}

                  {/* Cargando */}
                  {isExecutingSql && (
                    <div className="py-20 flex flex-col items-center justify-center space-y-4">
                      <span className="h-8 w-8 border-3 border-red-500/20 border-t-red-500 rounded-full animate-spin"></span>
                      <span className="text-xs font-mono text-gray-400">Consultando PostgreSQL...</span>
                    </div>
                  )}

                  {/* Tabla con scroll horizontal */}
                  {sqlResults && !isExecutingSql && (
                    <div className="overflow-x-auto rounded-lg border border-[#26262B] max-h-96">
                      <table className="w-full text-left text-sm font-mono whitespace-nowrap">
                        <thead>
                          <tr className="bg-[#121215] border-b border-[#26262B] text-gray-400 text-xs font-semibold">
                            <th className="py-3 px-4">socio_id</th>
                            <th className="py-3 px-4">nombre</th>
                            <th className="py-3 px-4">tipo_membresia</th>
                            <th className="py-3 px-4">estado</th>
                            <th className="py-3 px-4">fecha_registro</th>
                            <th className="py-3 px-4 text-right">ultimo_acceso</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#26262B]/60 bg-[#121215]/20">
                          {sqlResults.map((row, idx) => (
                            <tr key={idx} className="hover:bg-[#1E1E24]/20 transition-colors">
                              <td className="py-3 px-4 text-red-400 font-semibold">{row.socio_id}</td>
                              <td className="py-3 px-4 text-white font-medium">{row.nombre}</td>
                              <td className="py-3 px-4 text-gray-300">
                                <span className="bg-[#1E1E24] border border-[#2E2E35] px-1.5 py-0.5 rounded text-[11px]">
                                  {row.tipo_membresia}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${row.estado === 'Activo' ? 'text-green-400 bg-green-500/10 border border-green-500/20' : 'text-red-400 bg-red-500/10 border border-red-500/20'
                                  }`}>
                                  {row.estado}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-gray-400 text-xs">{row.fecha_registro}</td>
                              <td className="py-3 px-4 text-right text-gray-300 text-xs">{row.ultimo_acceso}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                </div>
              </div>

            </div>
          )}

        </div>

      </main>

      {/* ==========================================
          ANIMACIONES Y ESTILOS EXTRA (OPCIONAL EN CSS)
          ========================================== */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-scaleUp {
          animation: scaleUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

    </div>
  );
}
