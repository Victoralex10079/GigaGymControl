"use client";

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
  Search
} from 'lucide-react';
import {
  obtenerMetricasDashboard,
  obtenerUltimosAccesos,
  registrarAccesoSocio,
  ejecutarQueryConsola
} from './actions';

export default function Page() {
  // ==========================================
  // ESTADOS PRINCIPALES Y ESCUDO DE HIDRATACIÓN
  // ==========================================
  const [montado, setMontado] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'checador' | 'consola'>('dashboard');

  // Estados de datos (SQL -> UI)
  const [metricas, setMetricas] = useState<any>({ sociosActivos: 0, ingresosTotales: 0, accesosHoy: 0 });
  const [ultimosAccesos, setUltimosAccesos] = useState<any[]>([]);

  // Estados de interacción del Checador
  const [checadorInput, setChecadorInput] = useState('');
  const [resultadoChecador, setResultadoChecador] = useState<any>({ exito: null, mensaje: "" });

  // Estados de interacción de la Consola SQL
  const [queryInput, setQueryInput] = useState("SELECT * FROM socios;");
  const [resultadoSQL, setResultadoSQL] = useState<any>({ exito: null, columnas: [], filas: [], mensaje: "" });

  // ==========================================
  // MANEJADORES DE EFECTOS Y DATOS
  // ==========================================
  const cargarDatosBaseDatos = async () => {
    const dataMetricas = await obtenerMetricasDashboard();
    const dataAccesos = await obtenerUltimosAccesos();
    setMetricas(dataMetricas);
    setUltimosAccesos(dataAccesos);
  };

  useEffect(() => {
    setMontado(true); // Activa el cliente una vez que llega de forma segura al navegador
    cargarDatosBaseDatos();
  }, []);

  const handleChecadorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseInt(checadorInput);
    if (isNaN(id)) return;

    const respuesta = await registrarAccesoSocio(id);
    setResultadoChecador({ exito: respuesta.exito, mensaje: respuesta.mensaje });
    setChecadorInput('');
    await cargarDatosBaseDatos(); // Sincroniza métricas e historial de inmediato
  };

  const handleEjecutarQuery = async () => {
    const respuesta = await ejecutarQueryConsola(queryInput);
    setResultadoSQL(respuesta);
  };

  // ==========================================
  // FILTRO PROTECTOR PARA COMPILACIÓN EN VERCEL
  // ==========================================
  if (!montado) {
    return (
      <div className="min-h-screen bg-[#090d16] text-white flex items-center justify-center font-sans">
        <div className="text-center relative">
          <div className="absolute -inset-1 rounded-full bg-emerald-500/20 blur-xl animate-pulse"></div>
          <p className="text-2xl font-bold tracking-widest uppercase text-emerald-400 relative">GigaGym Control</p>
          <p className="text-xs text-slate-400 mt-2 tracking-wider relative font-mono">Iniciando entorno relacional...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDERIZADO DEL DISEÑO VISUAL (TAILWIND)
  // ==========================================
  return (
    <div className="flex h-screen bg-[#090d16] text-slate-100 font-sans overflow-hidden relative">
      
      {/* Luces de fondo decorativas (Mesh Glows) */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-teal-500/5 rounded-full blur-[150px] pointer-events-none" />

      {/* SIDEBAR */}
      <aside className="w-72 bg-slate-900/60 backdrop-blur-xl border-r border-slate-800/40 flex flex-col justify-between relative z-10">
        <div className="p-6">
          {/* Brand/Logo */}
          <div className="flex items-center gap-3.5 mb-10 group">
            <div className="bg-gradient-to-br from-emerald-500 to-teal-500 p-2.5 rounded-xl shadow-lg shadow-emerald-500/10 group-hover:shadow-emerald-500/20 group-hover:scale-105 transition-all duration-300">
              <Dumbbell className="w-5 h-5 text-[#090d16]" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-wider text-slate-100 bg-gradient-to-r from-white via-slate-200 to-emerald-400 bg-clip-text text-transparent">
                GIGAGYM
              </h1>
              <p className="text-[10px] text-emerald-400/80 font-mono tracking-widest uppercase font-semibold">
                Control Panel
              </p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-1.5">
            {[
              { id: 'dashboard', label: 'Tablero Principal', icon: LayoutDashboard },
              { id: 'checador', label: 'Simulador Checador', icon: Fingerprint },
              { id: 'consola', label: 'Consola SQL Interactiva', icon: Terminal }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-sm font-medium relative transition-all duration-300 group ${
                    isActive
                      ? 'text-emerald-400 bg-emerald-500/[0.06] border border-emerald-500/15'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/35 border border-transparent'
                  }`}
                >
                  {/* Active Indicator Line */}
                  <div
                    className={`absolute left-0 top-3.5 bottom-3.5 w-[3px] rounded-r-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)] transition-all duration-300 ${
                      isActive ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-0'
                    }`}
                  />
                  <Icon className={`w-4 h-4 shrink-0 transition-transform duration-300 ${isActive ? 'text-emerald-400 scale-105' : 'text-slate-400 group-hover:scale-105'}`} />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Database Status Footer */}
        <div className="p-6 border-t border-slate-800/40 bg-slate-950/20">
          <div className="flex items-center justify-center gap-2 px-3 py-2 bg-emerald-950/10 border border-emerald-500/10 rounded-lg">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#34d399]" />
            <span className="text-[10px] font-mono text-slate-400 tracking-wider">
              DB: PostgreSQL Serverless
            </span>
          </div>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1 flex flex-col overflow-y-auto bg-transparent relative z-10">
        <main className="p-8 max-w-7xl w-full mx-auto flex-1 flex flex-col justify-start">

          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fadeIn w-full">
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/30 pb-6">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-100">Panel de Control General</h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Análisis en tiempo real de membresías y accesos agregados vía motor PostgreSQL.
                  </p>
                </div>
                <div className="flex items-center gap-2 self-start md:self-auto text-xs text-slate-400 font-mono bg-slate-900/60 border border-slate-800/50 px-3.5 py-1.5 rounded-lg">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Última sincronización: Hoy</span>
                </div>
              </div>

              {/* TARJETAS KPI */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Socios Activos',
                    value: metricas.sociosActivos,
                    icon: Users,
                    desc: 'Membresías con estatus activo',
                    color: 'from-emerald-500/10 to-teal-500/5',
                    textColor: 'text-emerald-400'
                  },
                  {
                    title: 'Ingresos Totales',
                    value: `$${(metricas.ingresosTotales || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    icon: DollarSign,
                    desc: 'Facturación histórica acumulada',
                    color: 'from-teal-500/10 to-emerald-500/5',
                    textColor: 'text-teal-400'
                  },
                  {
                    title: 'Accesos Hoy',
                    value: metricas.accesosHoy,
                    icon: Clock,
                    desc: 'Registros biométricos detectados',
                    color: 'from-emerald-500/10 to-teal-500/5',
                    textColor: 'text-emerald-400'
                  }
                ].map((kpi, index) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={index}
                      className="bg-gradient-to-b from-slate-900/40 to-slate-950/40 backdrop-blur-md border border-slate-800/40 p-6 rounded-2xl flex items-center justify-between group hover:scale-[1.02] hover:shadow-[0_8px_30px_rgb(9,13,22)] hover:border-slate-700/50 transition-all duration-300"
                    >
                      <div className="space-y-2.5">
                        <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">{kpi.title}</p>
                        <h3 className={`text-3xl font-extrabold tracking-tight ${kpi.textColor}`}>
                          {kpi.value}
                        </h3>
                        <p className="text-[10px] text-slate-500">{kpi.desc}</p>
                      </div>
                      <div className={`p-3.5 rounded-xl bg-gradient-to-br ${kpi.color} border border-emerald-500/10 text-emerald-400 shadow-inner group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* TABLA DE ÚLTIMOS ACCESOS */}
              <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/40 rounded-2xl overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-slate-800/40 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <h4 className="font-bold text-sm tracking-wide text-slate-200">
                      Monitoreo de Entradas Recientes (Relación Triple SQL JOIN)
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/20 border border-emerald-500/20 px-2 py-0.5 rounded">
                    Live Feed
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-slate-950/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800/40">
                      <tr>
                        <th className="px-6 py-4 font-semibold">ID Acceso</th>
                        <th className="px-6 py-4 font-semibold">Socio</th>
                        <th className="px-6 py-4 font-semibold">Membresía</th>
                        <th className="px-6 py-4 font-semibold">Fecha y Hora</th>
                        <th className="px-6 py-4 font-semibold text-right">Veredicto</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/20">
                      {ultimosAccesos.map((acceso: any, idx: number) => {
                        const isPermitted = acceso.tipo_entrada === 'Permitido';
                        return (
                          <tr
                            key={acceso.id_acceso}
                            className="hover:bg-slate-800/20 transition-colors duration-200 group"
                          >
                            <td className="px-6 py-4 font-mono text-xs text-emerald-400/90 font-medium">
                              #{String(acceso.id_acceso).padStart(4, '0')}
                            </td>
                            <td className="px-6 py-4">
                              <span className="font-semibold text-slate-200 group-hover:text-white transition-colors">
                                {acceso.socio_nombre}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-xs text-slate-300 font-mono bg-slate-900/60 px-2.5 py-1 rounded-md border border-slate-800/40">
                                {acceso.membresia_nombre}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-400 font-mono">
                              {new Date(acceso.fecha_hora).toLocaleString()}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide border uppercase ${
                                  isPermitted
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.05)]'
                                    : 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-[0_0_12px_rgba(244,63,94,0.05)]'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${isPermitted ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                                {acceso.tipo_entrada}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {ultimosAccesos.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-10 text-center text-slate-500 text-xs">
                            No se registran accesos recientes. Realice un escaneo en el Checador.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: SIMULADOR CHECADOR */}
          {activeTab === 'checador' && (
            <div className="max-w-xl mx-auto w-full space-y-8 py-6 animate-fadeIn flex-1 flex flex-col justify-center">
              <div className="text-center space-y-2">
                <div className="inline-flex bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-full text-emerald-400 mb-2">
                  <Fingerprint className="w-6 h-6 animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-100">Simulador de Acceso Biométrico</h2>
                <p className="text-slate-400 text-xs max-w-sm mx-auto">
                  Escanea el número de socio para comprobar vigencia e insertar datos con llaves foráneas.
                </p>
              </div>

              {/* Terminal de Acceso de Hardware simulado */}
              <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500" />
                
                {/* Visual interface details */}
                <div className="flex justify-between items-center mb-6 text-[10px] font-mono text-slate-500 tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    SYSTEM ONLINE
                  </span>
                  <span>HW VERSION: GGYM-X1</span>
                </div>

                <form onSubmit={handleChecadorSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
                      ID del Socio (Código de Barras/RFID)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={checadorInput}
                        onChange={(e) => setChecadorInput(e.target.value)}
                        placeholder="Ingresa ID numérico (Ej. 1, 2)"
                        className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-5 py-4 font-mono text-xl text-center text-emerald-400 placeholder-slate-700 focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/10 focus:shadow-[0_0_15px_rgba(16,185,129,0.08)] transition-all duration-300"
                        autoFocus
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#090d16] font-bold py-4 rounded-xl transition-all duration-300 shadow-[0_4px_20px_rgba(16,185,129,0.15)] hover:shadow-[0_4px_25px_rgba(16,185,129,0.3)] hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 text-sm uppercase tracking-wider"
                  >
                    <Fingerprint className="w-4 h-4 shrink-0" />
                    Registrar Entrada
                  </button>
                </form>
              </div>

              {/* VISUALIZADOR DE VEREDICTO */}
              {resultadoChecador.exito !== null && (
                <div
                  className={`p-6 rounded-2xl border flex items-start gap-4 animate-scaleUp shadow-xl transition-all duration-300 relative overflow-hidden ${
                    resultadoChecador.exito
                      ? 'bg-emerald-950/20 border-emerald-500/35 text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.08)]'
                      : 'bg-rose-950/20 border-rose-500/35 text-rose-300 shadow-[0_0_30px_rgba(244,63,94,0.08)]'
                  }`}
                >
                  <div className="absolute top-0 right-0 p-4 font-mono text-[9px] opacity-20 uppercase tracking-widest">
                    Veredicto
                  </div>

                  {resultadoChecador.exito ? (
                    <div className="bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20 text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                  ) : (
                    <div className="bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20 text-rose-400 shrink-0">
                      <XCircle className="w-6 h-6" />
                    </div>
                  )}

                  <div className="space-y-1">
                    <h5 className="font-bold text-base tracking-tight">
                      {resultadoChecador.exito ? 'Acceso Autorizado' : 'Acceso Rechazado'}
                    </h5>
                    <p className="text-xs opacity-90 leading-relaxed font-sans">
                      {resultadoChecador.mensaje}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: CONSOLA SQL */}
          {activeTab === 'consola' && (
            <div className="space-y-6 animate-fadeIn w-full">
              {/* Header */}
              <div className="border-b border-slate-800/30 pb-4">
                <h2 className="text-2xl font-bold tracking-tight text-slate-100">Consola SQL Interactiva</h2>
                <p className="text-slate-400 text-xs mt-1">
                  Escribe y ejecuta sentencias de PostgreSQL directamente en tu base de datos cloud.
                </p>
              </div>

              {/* Ventana IDE Mock */}
              <div className="bg-slate-950 border border-slate-800/60 rounded-2xl overflow-hidden shadow-2xl">
                {/* IDE Tab Header */}
                <div className="bg-slate-900/80 px-4 py-3 border-b border-slate-900 flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    {/* Mac buttons */}
                    <div className="flex gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-rose-500/30 hover:bg-rose-500 transition-colors cursor-pointer" />
                      <span className="w-3 h-3 rounded-full bg-yellow-500/30 hover:bg-yellow-500 transition-colors cursor-pointer" />
                      <span className="w-3 h-3 rounded-full bg-emerald-500/30 hover:bg-emerald-500 transition-colors cursor-pointer" />
                    </div>

                    {/* Active File Tab */}
                    <div className="flex items-center gap-2 bg-[#090d16] px-3.5 py-1.5 rounded-t-lg border-t border-x border-slate-800/40 text-xs text-emerald-400 font-mono relative -bottom-3">
                      <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                      <span>query.sql</span>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest hidden sm:inline">
                    PostgreSQL 16 Editor
                  </span>
                </div>

                {/* Editor Body */}
                <div className="p-4 relative bg-[#090d16]">
                  {/* Code Area */}
                  <textarea
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    rows={6}
                    className="w-full bg-[#090d16] font-mono text-sm text-emerald-300 placeholder-emerald-950/60 focus:outline-none resize-none leading-relaxed selection:bg-emerald-500/25 selection:text-white"
                  />
                </div>

                {/* Editor Footer / Run Bar */}
                <div className="bg-slate-900/50 px-4 py-3.5 border-t border-slate-800/40 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                  <span className="text-[10.5px] text-slate-500 font-mono">
                    Sugerencias: <code className="text-emerald-500/70 select-all font-semibold">SELECT * FROM socios;</code> o <code className="text-emerald-500/70 select-all font-semibold">SELECT * FROM membresias;</code>
                  </span>
                  
                  <button
                    onClick={handleEjecutarQuery}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 text-xs uppercase tracking-wider shadow-[0_4px_15px_rgba(16,185,129,0.15)] active:scale-95 cursor-pointer self-end sm:self-auto"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950 shrink-0" />
                    Ejecutar Consulta
                  </button>
                </div>
              </div>

              {/* SALIDA DE LA TERMINAL / RESULTADOS */}
              {resultadoSQL.mensaje && (
                <div className="space-y-4 animate-scaleUp">
                  {/* Response message log */}
                  <div className={`p-4 rounded-xl font-mono text-xs border ${
                    resultadoSQL.exito
                      ? 'bg-emerald-950/5 border-emerald-500/20 text-slate-300 shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)]'
                      : 'bg-rose-950/15 border-rose-500/25 text-rose-300 shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)]'
                  }`}>
                    <div className="flex items-center gap-2 font-semibold mb-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${resultadoSQL.exito ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                      {resultadoSQL.exito ? 'SQL EXECUTION SUCCESS' : 'SQL EXECUTION ERROR'}
                    </div>
                    <span className="opacity-95">{resultadoSQL.mensaje}</span>
                  </div>

                  {/* TABLA DINÁMICA DE LA CONSOLA */}
                  {resultadoSQL.exito && resultadoSQL.filas.length > 0 && (
                    <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/40 rounded-xl overflow-hidden shadow-xl">
                      <div className="overflow-x-auto max-h-[300px]">
                        <table className="w-full text-left text-xs font-mono border-collapse">
                          <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider border-b border-slate-800/50 sticky top-0">
                            <tr>
                              {resultadoSQL.columnas.map((col: string) => (
                                <th key={col} className="px-5 py-3.5 font-bold whitespace-nowrap">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/25">
                            {resultadoSQL.filas.map((fila: any, idx: number) => (
                              <tr key={idx} className="hover:bg-slate-800/15 transition-colors">
                                {resultadoSQL.columnas.map((col: string) => (
                                  <td key={col} className="px-5 py-3.5 text-slate-300 whitespace-nowrap">
                                    {typeof fila[col] === 'object' && fila[col] !== null
                                      ? new Date(fila[col]).toLocaleString()
                                      : String(fila[col] ?? 'NULL')}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}