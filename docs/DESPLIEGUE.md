# Configuración y despliegue

[Inicio](../README.md)

## Entornos

`src/environments/environment.model.ts` define los contratos. `environment.ts` es base; Angular reemplaza por `environment.development.ts` o `environment.prod.ts` según configuración. Ejemplo sin credenciales:

```typescript
import { Environment } from './environment.model';
export const environment: Environment = {
  production: true,
  contentful: { spaceId: 'SPACE_ID', accessToken: 'CDA_TOKEN', environmentId: 'master' },
  emailjs: { serviceId: 'service_cridec', templateId: 'template_cridec_contacto', publicKey: 'PUBLIC_KEY', recaptchaSiteKey: 'SITE_KEY' }
};
```

En desarrollo usar production false y la clave CDA de desarrollo. No incluir secretos, tokens Preview/Management ni claves privadas. Los valores cliente son visibles en el bundle.

## Servicios

Contentful: Settings/API keys, habilitar master y usar CDA. EmailJS: servicio Gmail `service_cridec`, plantilla `template_cridec_contacto`, API client-side, destinatario institucional fijo, Reply To `{{correo_electronico}}`, asunto `CRIDEC - Nueva solicitud: {{asunto}}`. Activar Do not save private data y verificación reCAPTCHA v2 en la plantilla; la clave secreta se configura allí, nunca en Angular. Parámetros: nombre, correo_electronico, telefono, asunto, mensaje, fecha_envio, g-recaptcha-response. El plan utilizado no permitió guardar la lista de dominios.

Google reCAPTCHA: v2 checkbox, verificación de origen habilitada, dominios `localhost`, `pagina-cridec.web.app`, `pagina-cridec.firebaseapp.com` sin protocolo ni puerto. Site key en Angular. Conservar la correspondencia entre site key y secret.

Firebase: proyecto `pagina-cridec`, plan Spark, alias default en `.firebaserc`. `firebase.json` sirve `dist/PaginaCridec/browser` y reescribe rutas a `/index.html`. No ejecutar firebase init sobre la configuración existente sin necesidad.

## Procedimiento reproducible

```powershell
npm ci
npx tsc --noEmit -p tsconfig.app.json
npx tsc --noEmit -p tsconfig.spec.json
npx ng test --watch=false
npx ng build --configuration production
Test-Path dist/PaginaCridec/browser/index.html
Test-Path dist/PaginaCridec/browser/favicon.ico
firebase login
firebase use
firebase emulators:start --only hosting --project pagina-cridec
```

Validar navegación y recargas en el emulador, detener con Ctrl+C. Confirmar que el proyecto activo es el correcto y que las pruebas pasaron antes de publicar:

```powershell
firebase deploy --only hosting --project pagina-cridec
```

Confirmar Deploy complete y abrir https://pagina-cridec.web.app. Repetir pruebas de aceptación. El primer despliegue publicó 51 archivos el 17/12/2026.

## Operación de versiones

Registrar commit y fecha de cada despliegue. Ante una regresión, usar el historial de versiones de Firebase Hosting para restaurar una versión conocida o recompilar un commit aprobado con sus dependencias y configuración correspondientes. Verificar luego rutas y contacto. La restauración del hosting no restaura contenidos CMS.

La URL de revisión es pública con meta robots noindex,nofollow. Para un dominio personalizado, usar el asistente de Firebase Hosting, configurar DNS según sus instrucciones, esperar HTTPS y actualizar dominios reCAPTCHA; comprobar EmailJS y retirar noindex únicamente con autorización institucional. No se requiere un nuevo despliegue por editar entradas publicadas.
