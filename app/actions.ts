'use server';
import { sql } from '@vercel/postgres';

//Funcion para las tarjetas KPI del Dashboard
export async function obtenerMetricasDashboard() {
    try {
        //Consulta para obtener socios con el estado 'ACTIVO'
        const sociosActivosQuery = sql`SELECT COUNT(*)::int FROM socios WHERE estado = 'Activo';`;

        //Suma el monto total de pagos registrados
        const ingresosQuery = sql`SELECT COALESCE(SUM(monto), 0)::float FROM pagos;`;

        const accesosHoyQuery = sql`SELECT COUNT(*)::int FROM accesos WHERE fecha_hora::date = CURRENT_DATE;`;

        const [sociosRes, ingresosRes, accesoRes] = await Promise.all([
            sociosActivosQuery,
            ingresosQuery,
            accesosHoyQuery,
        ]);

        return {
            sociosActivos: sociosRes.rows[0].count,
            ingresosTotales: ingresosRes.rows[0].coalesce,
            accesosHoyQuery: accesoRes.rows[0].count
        };
    }
    catch (e) {
        console.error('Error al obtener métricas:', e);
        return {
            sociosActivos: 0,
            ingresosTotales: 0,
            accesosHoyQuery: 0
        };
    }
}

export async function obtenerUltimosAccesos() {
    try {
        const { rows } = await sql`
        SELECT
            a.id_acceso,
            s.nombre AS socio_nombre,
            m.nombre AS membresia_nombre,
            a.fecha_hora,
            a.tipo_entrada
        FROM acceso a
        JOIN socios s ON a.id_socio = s.id_socio
        JOIN membresias m ON s.id_membresia = m.id_membresia
        ORDER BY a.fecha_hora DESC
        LIMIT 5;
        `
        return rows;
    } catch (error) {
        console.error("Error en SQL de últimos accesos:", error);
        return [];
    }
}

//Funcion para el simulador del checador(registro de entrada)
export async function registrarAccesoSocio(idSocio: number) {
    try {
        //Se verifica con SQL si el socio existe y su estado
        const socioRes = await sql`SELECT estado FROM socios WHERE id_socio = ${idSocio};`;

        if (socioRes.rows.length === 0) {
            return { exito: false, mensaje: "Socio no registrado." }
        }
        const estadoSocio = socioRes.rows[0].estado;
        const tipoEntrada = estadoSocio === 'Activo' ? 'Permitido' : 'Denegado';

        //Se inserta el registro con lo que dictamine el query anterior
        await sql`
        INSERT INTO accesos (id_socio, tipo_entrada)
        VALUES (${idSocio}, ${tipoEntrada});`;

        return {
            exito: estadoSocio === 'Activo',
            mensaje: estadoSocio === 'Activo' ? "Acceso Permitido" : "Acceso Denegado: Socio Inactivo"
        };

    } catch (error) {
        console.error("Error en Server Action de checador: ", error);
        return { exito: false, mensaje: "Error interno del servidor" };
    }
}