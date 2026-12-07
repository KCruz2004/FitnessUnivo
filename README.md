# FitnessUnivo - Control de gimnasio

Aplicación académica para administrar los socios y las membresías de un gimnasio. Incluye registro e inicio de sesión, inscripción y edición de socios (plan, objetivo de entrenamiento, entrenador, cuota y notas de progreso), filtros por estado de la membresía y persistencia local. Funciona en el navegador y como aplicación de escritorio con Electron.

## Requisitos

- Node.js 20 o posterior
- npm

## Ejecutar en navegador

```bash
npm install
npm run web
```

Abre la dirección local que muestra Vite (normalmente `http://localhost:5173`). Para generar los archivos que se publican en un hosting estático, ejecuta `npm run build`; el contenido listo queda en `dist/`.

## Ejecutar en Electron (versión de escritorio)

```bash
npm install
npm start
```

El comando genera primero la versión web y abre la ventana de escritorio con Electron. Para crear un instalador de Windows:

```bash
npm run desktop:dist
```

El instalador se genera en `release/`.

## Publicar la versión web en GitHub Pages

El repositorio incluye el flujo `.github/workflows/deploy-pages.yml`.

1. En el repositorio, abre **Settings → Pages** y selecciona **GitHub Actions** como origen.
2. Sube un cambio a la rama `main` o ejecuta el flujo **Publicar versión web en GitHub Pages** desde **Actions**.
3. Abre la URL que muestra la implementación (por ejemplo `https://<usuario>.github.io/<repositorio>/`).

## Campos del registro de socio

| Sección | Campos |
| --- | --- |
| Datos del socio | Nombre, fecha de inscripción, teléfono, objetivo de entrenamiento |
| Membresía y seguimiento | Plan (Mensual, Trimestral, Anual, Estudiante, Pase diario), estado (Prueba, Activa, Por vencer, Vencida, Suspendida), cuota, entrenador asignado, notas de progreso |

## Demostración sugerida

1. Registra una cuenta con nombre y correo ficticios.
2. Cierra sesión e inicia sesión con esa cuenta.
3. Inscribe un socio, por ejemplo «Carlos Rivas», plan Mensual, objetivo Ganar masa muscular.
4. Edítalo: cambia el plan a Trimestral, el estado a «Por vencer» y agrega una nota de progreso.
5. Cierra y vuelve a abrir el registro para mostrar que los cambios siguen guardados.
6. Repite el flujo en el navegador y en la aplicación Electron.

## Alcance de almacenamiento

Esta versión es una demostración académica sin servidor. Las cuentas y los socios se guardan en el almacenamiento local del navegador o de Electron, y cada entorno tiene su propio almacenamiento; no se sincronizan entre dispositivos. La contraseña se guarda como hash con sal, pero el almacenamiento local no sustituye un sistema de autenticación de producción. Usa datos ficticios y no uses contraseñas reales.

## Si Electron dice que no se instaló correctamente

Usa una versión LTS de Node.js (20 o 22). Con versiones de prueba (por ejemplo
Node 26 alpha), el instalador de Electron puede terminar sin descomprimir el
programa. Instala la versión LTS, borra `node_modules` y ejecuta `npm install`
de nuevo.

## Si PowerShell muestra ENOENT con C:\msys64\ucrt64\bin

Revisa el valor con `npm config get script-shell`. Si aparece esa carpeta, ejecuta
`npm config delete script-shell` para volver al shell predeterminado. Si la
configuración viene de una variable de la sesión, revisa `$env:npm_config_script_shell`
y quítala con `Remove-Item Env:npm_config_script_shell` antes de ejecutar `npm start`.

## Guion breve para el video

- **Introducción.** «FitnessUnivo es una aplicación para administrar un gimnasio.
  Cada socio tiene su plan, su objetivo de entrenamiento, el entrenador asignado,
  la cuota y el estado de su membresía, para saber quién está al día y quién
  debe renovar».
- **Navegador.** Muestra la URL publicada. Registra un usuario ficticio, cierra
  sesión e inicia sesión de nuevo. Inscribe al socio «Carlos Rivas», plan
  Mensual, objetivo Ganar masa muscular. Edítalo, cambia el plan a Trimestral,
  el estado a Por vencer y añade la nota «Subió 5 kg en press de banca». Guarda,
  recarga y vuelve a abrir el registro.
- **Escritorio.** Muestra la terminal ejecutando `npm start`. Abre la ventana
  de Electron y repite el registro, el inicio de sesión, la inscripción y la
  edición. Cierra y vuelve a abrir la aplicación, y muestra el cambio guardado.
- **Cierre.** «Ambas versiones usan la misma interfaz. Cada entorno conserva
  sus cuentas y socios en su propio almacenamiento local».

## Íconos

La interfaz usa Material Symbols Rounded de Google mediante
`@material-symbols/svg-400` (Apache 2.0). Vite incluye solo los íconos
importados en `src/icons.js`, así que están disponibles en Electron sin conexión.
