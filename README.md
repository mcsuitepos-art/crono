# Cronómetro PAES

Aplicación de sala para administrar ensayos PAES con temporizador configurable, alertas automáticas, perfil de pruebas y modo de proyección.

## Características

- Gestión de múltiples ensayos con nombre, duración y color identificador.
- Temporizador principal con iniciar, pausar, reanudar, reiniciar y finalizar.
- Alertas programables por minutos transcurridos o minutos restantes.
- Sonido y voz sintetizada para cada alerta.
- Persistencia en `localStorage` para mantener el estado tras recargas.
- Modo fullscreen optimizado para proyectar en aula.
- Panel responsive con diseño moderno y legible a distancia.
- Exportar/importar configuración en JSON.

## Ejecutar en desarrollo

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Preparar para producción

```bash
npm run build
npm start
```

## Archivos clave

- `app/page.tsx` – punto de entrada principal.
- `app/PAESTimerApp.tsx` – componente cliente con lógica de temporizador.
- `app/components/AlertEditor.tsx` – editor de alertas programables.
- `app/components/ProjectionView.tsx` – vista de pantalla de proyección.
- `app/lib/storage.ts` – persistencia en `localStorage`.
- `app/lib/types.ts` – tipos TypeScript para el dominio.

## Notas

Esta app fue diseñada para uso en sala de clases y proyección en monitores de estudiantes. Incluye atajos de teclado: `Space` para iniciar/pausar/reanudar, `R` para reiniciar y `F` para pantalla completa.
