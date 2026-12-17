# Página institucional CRIDEC

Consejo Regional Indígena de Caldas — *Tejiendo caminos de lucha y resistencia.*

Aplicación institucional para consultar información, noticias, pronunciamientos y multimedia, y enviar solicitudes de contacto. Desarrollo: Jhoan Sebastian Saldarriaga Villada (JSSV).

**Entrega de referencia:** 17 de diciembre de 2026, commit `69861f2`, rama `feature/contentful-integration`. Publicación para revisión del cliente: https://pagina-cridec.web.app.

## Arquitectura y módulos

Angular standalone, SPA con renderizado CSR, Contentful como CMS, Firebase Hosting, EmailJS con Gmail y Google reCAPTCHA v2. No requiere servidor propio. Las publicaciones del CMS no requieren recompilar la aplicación.

| Ruta | Módulo |
|---|---|
| `/` | Inicio: presentación, banners, indicadores y noticias recientes |
| `/institucional` | Misión, visión, historia y principios |
| `/afiliados` | Organizaciones y detalles |
| `/consejerias` | Imágenes y descripciones |
| `/solicitudes` | Pronunciamientos |
| `/noticias` | Noticias y detalles |
| `/multimedia` | Videoteca y fototeca |
| `/contacto` | Información institucional y solicitudes |

## Dependencias instaladas

Versiones resueltas en el package-lock.json de V8.

| Paquete | Versión |
|---|---|
| `@angular/cdk` | 21.2.14 |
| `@angular/common` | 21.2.27 |
| `@angular/compiler` | 21.2.27 |
| `@angular/core` | 21.2.27 |
| `@angular/forms` | 21.2.27 |
| `@angular/material` | 21.2.14 |
| `@angular/platform-browser` | 21.2.27 |
| `@angular/router` | 21.2.27 |
| `@emailjs/browser` | 5.0.3 |
| `bootstrap` | 5.3.8 |
| `bootstrap-icons` | 1.13.1 |
| `contentful` | 11.12.11 |
| `rxjs` | 7.8.2 |
| `tslib` | 2.8.1 |
| `@angular/build` | 21.2.33 |
| `@angular/cli` | 21.2.33 |
| `@angular/compiler-cli` | 21.2.27 |
| `@types/node` | 20.19.30 |
| `jsdom` | 27.4.0 |
| `typescript` | 5.9.3 |
| `vitest` | 4.1.12 |

## Ejecución

Entorno de referencia: Windows 11, PowerShell, Node 22.20.0, npm 10.9.3, Firebase CLI 15.40.0.

```powershell
npm ci
npm start
```

Abrir http://localhost:4200. Configurar previamente los archivos de `src/environments/` según [Despliegue](docs/DESPLIEGUE.md). Nunca incorporar secretos administrativos al cliente web.

## Validación y compilación

```powershell
npx tsc --noEmit -p tsconfig.app.json
npx tsc --noEmit -p tsconfig.spec.json
npx ng test --watch=false
npx ng build --configuration production
```

Salida: `dist/PaginaCridec/browser`. La entrega registró 1.019 pruebas unitarias en 48 suites y 47 verificaciones manuales aprobadas. Consultar [Pruebas](docs/PRUEBAS.md).

## Documentación

- [Arquitectura](docs/ARQUITECTURA.md)
- [Contentful](docs/CONTENTFUL.md)
- [Manual Administracion](docs/MANUAL_ADMINISTRACION.md)
- [Despliegue](docs/DESPLIEGUE.md)
- [Mantenimiento](docs/MANTENIMIENTO.md)
- [Pruebas](docs/PRUEBAS.md)

## Condiciones de operación

La URL de revisión es pública; `noindex` no restringe acceso. El formulario está habilitado y las pruebas de correo fueron reales. El tratamiento de datos personales debe ajustarse a la política institucional aprobada antes de la difusión definitiva. Los servicios están sujetos a cuotas y condiciones de sus proveedores.
