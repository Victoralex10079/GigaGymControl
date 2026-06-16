# GigaGym Control

GigaGym Control es una aplicación web premium de gestión y monitoreo para gimnasios, diseñada con una estética moderna en modo oscuro, desarrollada sobre **Next.js 14+ (App Router)** utilizando **TypeScript**, **Tailwind CSS v4** y **Server Actions de PostgreSQL**.

## Características Principales

*   **Tablero Principal (Dashboard)**: Métricas KPI calculadas en tiempo real mediante agregaciones de SQL en PostgreSQL (Socios Activos, Ingresos Totales, y Accesos de Hoy), junto con una tabla detallada de accesos recientes mediante una consulta relacional de triple `JOIN`.
*   **Simulador de Checador Biométrico**: Interfaz inspirada en terminales de acceso físicas donde se simula el escaneo de IDs de socios para autorizar o denegar su entrada dependiendo de la vigencia de su membresía.
*   **Consola SQL Interactiva**: Editor de código integrado al estilo de un IDE de desarrollo (con pestañas y controles al estilo macOS) que permite ejecutar sentencias SQL personalizadas directamente en la base de datos cloud y visualizar los resultados en una tabla interactiva hacker-style.

## Tecnologías Utilizadas

*   **Next.js 16** (App Router y Server Actions)
*   **React 19**
*   **Tailwind CSS v4** (con animaciones personalizadas en `globals.css`)
*   **Lucide React** (para los íconos de la interfaz)
*   **PostgreSQL** (a través de `@vercel/postgres`)
*   **TypeScript**

## Configuración y Desarrollo

### Requisitos Previos

Asegúrate de configurar las variables de entorno de base de datos en tu archivo `.env.local` antes de iniciar el proyecto.

### Iniciar el Servidor de Desarrollo

Para ejecutar el entorno local de desarrollo:

```bash
npm run dev
# o bien
yarn dev
# o bien
pnpm dev
# o bien
bun dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver la aplicación.

### Construir para Producción

Para compilar la aplicación optimizada para producción:

```bash
npm run build
```
