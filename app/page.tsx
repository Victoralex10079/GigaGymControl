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
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center font-sans">
        <div className="text-center">
          <p className="text-xl font-semibold animate-pulse text-emerald-400">GigaGym Control</p>
          <p className="text-sm text-slate-400 mt-1">Iniciando entorno relacional...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDERIZADO DEL DISEÑO VISUAL (TAILWIND)
  // ==========================================
  return (
    <div className="flex h-screen bg-slate-950 text-white font-sans overflow-hidden">

      {/* SIDEBAR */}
      <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-emerald-500 p-2 rounded-lg">
              <Dumbbell className="w-6 h-6 text-slate-950" />
            </div>
            <h1 className="text-xl font-bold tracking-wider text-emerald-400">GIGAGYM</h1>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'dashboard' ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <LayoutDashboard className="w-5 h-5" /> Tablero Principal
            </button>
            <button
              onClick={() => setActiveTab('checador')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'checador' ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <Fingerprint className="w-5 h-5" /> Simulador Checador
            </button>
            <button
              onClick={() => setActiveTab('consola')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'consola' ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <Terminal className="w-5 h-5" /> Consola SQL Interactiva
            </button>
          </nav>
        </div>
        <div className="p-6 border-t border-slate-800 text-xs text-slate-500 text-center">
          Base de Datos: PostgreSQL Serverless
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1 flex flex-col overflow-y-auto bg-slate-950">
        <main className="p-8 flex-1">

          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fadeIn">
              <div>
                <h2 className="text-2xl font-bold">Panel de Control</h2>
                <p className="text-slate-400 text-sm">Métricas calculadas mediante agregaciones SQL en tiempo real.</p>
              </div>

              {/* TARJETAS KPI */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400 font-medium">Socios Activos</p>
                    <h3 className="text-3xl font-bold mt-2 text-emerald-400">{metricas.sociosActivos}</h3>
                  </div>
                  <div className="bg-slate-800 p-3 rounded-lg text-emerald-400"><Users className="w-6 h-6" /></div>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400 font-medium">Ingresos Totales</p>
                    <h3 className="text-3xl font-bold mt-2 text-emerald-400">${metricas.ingresosTotales.toFixed(2)}</h3>
                  </div>
                  <div className="bg-slate-800 p-3 rounded-lg text-emerald-400"><DollarSign className="w-6 h-6" /></div>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400 font-medium">Accesos Hoy</p>
                    <h3 className="text-3xl font-bold mt-2 text-emerald-400">{metricas.accesosHoy}</h3>
                  </div>
                  <div className="bg-slate-800 p-3 rounded-lg text-emerald-400"><Clock className="w-6 h-6" /></div>
                </div>
              </div>

              {/* TABLA DE ÚLTIMOS ACCESOS */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <div className="p-6 border-b border-slate-800"><h4 className="font-bold">Monitoreo de Entradas Recientes (JOIN de 3 Tablas)</h4></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-950 text-slate-400 uppercase text-xs tracking-wider border-b border-slate-800">
                      <tr>
                        <th className="px-6 py-4">ID</th>
                        <th className="px-6 py-4">Socio</th>
                        <th className="px-6 py-4">Membresía</th>
                        <th className="px-6 py-4">Fecha y Hora</th>
                        <th className="px-6 py-4">Veredicto</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {ultimosAccesos.map((acceso: any) => (
                        <tr key={acceso.id_acceso} className="hover:bg-slate-800/50 transition-colors">
                          <td className="px-6 py-4 font-mono text-emerald-400">#{acceso.id_acceso}</td>
                          <td className="px-6 py-4 font-medium text-slate-200">{acceso.socio_nombre}</td>
                          <td className="px-6 py-4 text-slate-300">{acceso.membresia_nombre}</td>
                          <td className="px-6 py-4 text-slate-400 font-mono text-xs">{new Date(acceso.fecha_hora).toLocaleString()}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${acceso.tipo_entrada === 'Permitido' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                              {acceso.tipo_entrada}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: SIMULADOR CHECADOR */}
          {activeTab === 'checador' && (
            <div className="max-w-xl mx-auto space-y-8 py-8 animate-fadeIn">
              <div className="text-center">
                <h2 className="text-2xl font-bold">Simulador de Checador de Entradas</h2>
                <p className="text-slate-400 text-sm mt-1">Dispara un flujo lógico con restricciones de llave foránea en Postgres.</p>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
                  <form onSubmit={handleChecadorSubmit} className="space-y-4">
                    <label className="block text-sm font-medium text-slate-300">Número de Socio (ID)</label>
                    <div className="flex gap-3">
                      <input
                        type="text"
                        value={checadorInput}
                        onChange={(e) => setChecadorInput(e.target.value)}
                        placeholder="Ej. 1 o 2"
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 font-mono text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                      <button type="submit" className="bg-emerald-500 text-slate-950 font-bold px-6 py-3 rounded-lg hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/10">
                        Escanear
                      </button>
                    </div>
                  </form>
                </div>

                {/* VISUALIZADOR DE VEREDICTO */}
                {resultadoChecador.exito !== null && (
                  <div className={`border p-6 rounded-xl flex items-center gap-4 animate-scaleUp ${resultadoChecador.exito ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-400' : 'bg-rose-950/30 border-rose-500/30 text-rose-400'}`}>
                    {resultadoChecador.exito ? <CheckCircle2 className="w-8 h-8 shrink-0" /> : <XCircle className="w-8 h-8 shrink-0" />}
                    <div>
                      <h5 className="font-bold text-lg">{resultadoChecador.exito ? 'Acceso Autorizado' : 'Acceso Rechazado'}</h5>
                      <p className="text-sm opacity-85 mt-0.5">{resultadoChecador.mensaje}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: CONSOLA SQL */}
          {activeTab === 'consola' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h2 className="text-2xl font-bold">Consola SQL Interactiva</h2>
                <p className="text-slate-400 text-sm">Ejecuta sentencias directamente en el motor PostgreSQL de la nube.</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden p-6 space-y-4 shadow-xl">
                <textarea
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-sm text-emerald-400 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                />
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-mono">Tip: Prueba con SELECT * FROM membresias;</span>
                  <button onClick={handleEjecutarQuery} className="bg-emerald-500 text-slate-950 font-bold px-5 py-2.5 rounded-lg hover:bg-emerald-400 transition-colors flex items-center gap-2 text-sm shadow-lg shadow-emerald-500/10">
                    <Play className="w-4 h-4 fill-slate-950" /> Ejecutar Consulta
                  </button>
                </div>
              </div>

              {/* SALIDA DE LA TERMINAL */}
              {resultadoSQL.mensaje && (
                <div className="space-y-4 animate-scaleUp">
                  <div className={`p-4 rounded-lg font-mono text-xs border ${resultadoSQL.exito ? 'bg-slate-900/50 border-slate-800 text-slate-300' : 'bg-rose-950/20 border-rose-500/20 text-rose-400'}`}>
                    {resultadoSQL.mensaje}
                  </div>

                  {/* TABLA DINÁMICA DE LA CONSOLA */}
                  {resultadoSQL.exito && resultadoSQL.filas.length > 0 && (
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-mono">
                          <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider border-b border-slate-800">
                            <tr>
                              {resultadoSQL.columnas.map((col: string) => (
                                <th key={col} className="px-5 py-3.5 font-bold">{col}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800">
                            {resultadoSQL.filas.map((fila: any, idx: number) => (
                              <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                                {resultadoSQL.columnas.map((col: string) => (
                                  <td key={col} className="px-5 py-3.5 text-slate-300">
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