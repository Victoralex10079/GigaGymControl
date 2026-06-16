'use server';

import { sql } from '@vercel/postgres';

// 1. Función para alimentar las tarjetas de KPI del Dashboard
export async function obtenerMetricasDashboard() {
    try {
        const sociosActivosQuery = sql`SELECT COUNT(*)::int FROM socios WHERE estado = 'ACTIVO';`;
        const ingresosQuery = sql`SELECT COALESCE(SUM(monto), 0)::float FROM pagos;`;
        const accesosHoyQuery = sql`SELECT COUNT(*)::int FROM accesos WHERE fecha_hora::date = CURRENT_DATE;`;

        const [sociosRes, ingresosRes, accesosRes] = await Promise.all([
            sociosActivosQuery,
            ingresosQuery,
            accesosHoyQuery
        ]);

        return {
            sociosActivos: sociosRes.rows[0].count,
            ingresosTotales: ingresosRes.rows[0].coalesce,
            accesosHoy: accesosRes.rows[0].count
        };
    } catch (error) {
        console.error("Error en SQL de métricas:", error);
        return { sociosActivos: 0, ingresosTotales: 0, accesosHoy: 0 };
    }
}

// 2. Función para listar los últimos 5 accesos usando un JOIN relacional
export async function obtenerUltimosAccesos() {
    try {
        const { rows } = await sql`
      SELECT 
        a.id_acceso,
        s.nombre AS socio_nombre,
        m.nombre AS membresia_nombre,
        a.fecha_hora,
        a.tipo_entrada
      FROM accesos a
      JOIN socios s ON a.id_socio = s.id_socio
      JOIN membresias m ON s.id_membresia = m.id_membresia
      ORDER BY a.fecha_hora DESC
      LIMIT 5;
    `;
        return rows;
    } catch (error) {
        console.error("Error en SQL de últimos accesos:", error);
        return [];
    }
}

// 3. Función para el Simulador de Checador (Registrar una entrada)
export async function registrarAccesoSocio(idSocio: number) {
    try {
        const socioRes = await sql`SELECT estado FROM socios WHERE id_socio = ${idSocio};`;

        if (socioRes.rows.length === 0) {
            return { exito: false, mensaje: "Socio no encontrado" };
        }

        const estadoSocio = socioRes.rows[0].estado;
        const tipoEntrada = estadoSocio === 'ACTIVO' ? 'Permitido' : 'Denegado';

        await sql`
      INSERT INTO accesos (id_socio, tipo_entrada) 
      VALUES (${idSocio}, ${tipoEntrada});
    `;

        return {
            exito: estadoSocio === 'ACTIVO',
            mensaje: estadoSocio === 'ACTIVO' ? "¡Acceso Permitido!" : "Acceso Denegado: Socio Inactivo"
        };
    } catch (error) {
        console.error("Error en Server Action de checador:", error);
        return { exito: false, mensaje: "Error interno del servidor" };
    }
}

// 4. Función para ejecutar cualquier consulta que el usuario escriba en la terminal
export async function ejecutarQueryConsola(queryTexto: string) {
    try {
        const resultado = await sql.query(queryTexto);
        return {
            exito: true,
            columnas: resultado.fields ? resultado.fields.map(f => f.name) : [],
            filas: resultado.rows || [],
            mensaje: `Consulta ejecutada con éxito. Renglones devueltos: ${resultado.rowCount}`
        };
    } catch (error: any) {
        console.error("Error en consola SQL:", error);
        return {
            exito: false,
            columnas: [],
            filas: [],
            mensaje: error.message
        };
    }
}