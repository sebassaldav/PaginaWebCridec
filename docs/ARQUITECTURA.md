# Arquitectura técnica

[Inicio](../README.md) · Referencia: V8, 69861f2.

## Diseño

SPA CSR: Firebase entrega HTML, CSS, JavaScript y recursos; Angular ejecuta la interfaz en el navegador. Contentful entrega contenido publicado mediante CDA; EmailJS recibe solicitudes y valida reCAPTCHA con su configuración de proveedor. Gmail recibe el mensaje. YouTube sirve el reproductor audiovisual.

```mermaid
flowchart TD
 U[Usuario] --> H[Firebase Hosting]
 H --> A[Angular CSR]
 A --> C[Contentful CDA]
 A --> R[Google reCAPTCHA v2]
 A --> E[EmailJS]
 E --> R
 E --> G[Gmail]
 A --> Y[YouTube]
```

CSR evita mantener un servidor de renderizado y simplifica el alojamiento gratuito. Como contrapartida, el contenido dinámico depende de JavaScript y las credenciales de lectura son visibles en el cliente. No existe API propia ni persistencia propia de solicitudes.

## Organización

`src/app/core` centraliza Contentful y EmailJS con tokens de inyección y fábricas de clientes. `shared` contiene modelos, operadores, servicios, utilidades, componentes y estilos reutilizables. Los módulos de negocio agrupan componentes, servicios, modelos y pruebas. `app.config.ts` registra es-CO y navegación con restauración de desplazamiento y anclas. Home se carga inicialmente; las otras siete rutas usan `loadComponent`. La ruta comodín redirige al inicio. Glosario permanece en el código sin ruta activa.

## Flujo de contenidos

Los servicios consultan Contentful mediante observables y `defer`, transforman las entradas tipadas en modelos de presentación y normalizan recursos. `RequestState` distingue carga, éxito, vacío y error; `toRequestState` evita confundir fallos con ausencia de contenido. Logo e información de contacto comparten consultas mediante `shareReplay`; la actualización puede requerir recargar la página. Los recursos se validan y las imágenes compatibles se optimizan mediante parámetros de Contentful. Los textos editoriales se interpolan como texto plano, no HTML arbitrario.

## Comportamiento por módulo

| Módulo | Diseño |
|---|---|
| Inicio | Presentación y noticias recientes con estados independientes; banners laterales adaptables |
| Institucional | Misión/visión, historia con galerías y principios ordenados |
| Afiliados | Listado y diálogo de detalle |
| Consejerías | Imagen institucional y descripción mediante tooltip |
| Pronunciamientos | Listado y diálogo de imagen |
| Noticias | Tarjeta compartida con Inicio, paginación y diálogo de detalle |
| Multimedia | Reproductor YouTube seleccionado y fototeca paginada |
| Contacto | Información CMS y formulario reactivo independiente |

## Flujo de contacto

1. Angular valida campos, consentimiento, honeypot y CAPTCHA.
2. El servicio EmailjsService valida nuevamente la solicitud en el cliente y construye los parámetros.
3. EmailJS recibe el token `g-recaptcha-response` y aplica la verificación configurada en la plantilla.
4. Gmail recibe el mensaje con destinatario fijo y Reply To del solicitante.
5. La interfaz limpia el formulario tras respuesta exitosa; ante error conserva los datos y solicita nueva verificación cuando corresponde.

La fecha se genera en el navegador con Intl.DateTimeFormat, es-CO y America/Bogota; no constituye sello de tiempo certificado. Las validaciones locales no son una frontera de seguridad. No hay garantía de idempotencia distribuida ni de entrega por el solo código HTTP exitoso.

## Presentación y pruebas

Angular Material, Bootstrap SCSS selectivo, iconos seleccionados, estilos responsive y componentes standalone. Se utilizan pruebas Vitest/jsdom, dobles de servicios e inyección de dependencias. Consultar [Pruebas](PRUEBAS.md).

## Inventario de código

Los siguientes archivos TypeScript de implementación corresponden al ZIP V8 (se excluyen pruebas):

- `src/app/app.config.ts`
- `src/app/app.routes.ts`
- `src/app/app.ts`
- `src/app/afiliados/afiliados.ts`
- `src/app/afiliados/components/afiliado-detalle/afiliado-detalle.ts`
- `src/app/afiliados/models/afiliado-dialog-data.model.ts`
- `src/app/afiliados/models/afiliado.model.ts`
- `src/app/afiliados/services/afiliado-dialog.service.ts`
- `src/app/afiliados/services/afiliados.service.ts`
- `src/app/consejerias/consejerias.ts`
- `src/app/consejerias/models/consejeria.model.ts`
- `src/app/consejerias/services/consejerias.service.ts`
- `src/app/contacto/contacto.ts`
- `src/app/contacto/components/formulario-contacto/formulario-contacto.ts`
- `src/app/contacto/components/recaptcha/recaptcha.ts`
- `src/app/contacto/models/solicitud-contacto.model.ts`
- `src/app/contacto/services/recaptcha.service.ts`
- `src/app/core/contentful/contentful-client.factory.ts`
- `src/app/core/contentful/contentful.config.ts`
- `src/app/core/contentful/contentful.errors.ts`
- `src/app/core/contentful/contentful.service.ts`
- `src/app/core/emailjs/emailjs-client.factory.ts`
- `src/app/core/emailjs/emailjs.config.ts`
- `src/app/core/emailjs/emailjs.service.ts`
- `src/app/footer/footer.ts`
- `src/app/glosario/glosario.model.ts`
- `src/app/glosario/glosario.service.ts`
- `src/app/glosario/glosario.ts`
- `src/app/home/home.ts`
- `src/app/home/models/presentacion-home.model.ts`
- `src/app/home/services/presentacion-home.service.ts`
- `src/app/institucional/institucional.ts`
- `src/app/institucional/models/historia.model.ts`
- `src/app/institucional/models/mision-vision.model.ts`
- `src/app/institucional/models/principio.model.ts`
- `src/app/institucional/services/institucional.service.ts`
- `src/app/multimedia/multimedia.ts`
- `src/app/multimedia/components/fototeca/fototeca.ts`
- `src/app/multimedia/components/videoteca/videoteca.ts`
- `src/app/multimedia/models/fotografia.model.ts`
- `src/app/multimedia/models/video.model.ts`
- `src/app/multimedia/services/fototeca.service.ts`
- `src/app/multimedia/services/videoteca.service.ts`
- `src/app/multimedia/utils/youtube-url.util.ts`
- `src/app/navbar/navbar.ts`
- `src/app/noticias/noticias.ts`
- `src/app/noticias/components/noticia-card/noticia-card.ts`
- `src/app/noticias/components/noticia-detalle/noticia-detalle.ts`
- `src/app/noticias/models/noticia-dialog-data.model.ts`
- `src/app/noticias/models/noticia.model.ts`
- `src/app/noticias/services/noticia-dialog.service.ts`
- `src/app/noticias/services/noticias.service.ts`
- `src/app/shared/components/logo-institucional/logo-institucional.ts`
- `src/app/shared/components/redes-sociales/redes-sociales.ts`
- `src/app/shared/config/paginator-intl.ts`
- `src/app/shared/models/informacion-contacto.model.ts`
- `src/app/shared/models/logo-institucional.model.ts`
- `src/app/shared/models/media-asset.model.ts`
- `src/app/shared/models/paginated-result.model.ts`
- `src/app/shared/models/request-state.model.ts`
- `src/app/shared/operators/request-state.operator.ts`
- `src/app/shared/services/informacion-contacto.service.ts`
- `src/app/shared/services/logo-institucional.service.ts`
- `src/app/shared/utils/contacto.util.ts`
- `src/app/shared/utils/contentful-asset.mapper.ts`
- `src/app/shared/utils/contentful-image.util.ts`
- `src/app/shared/utils/news-category.util.ts`
- `src/app/solicitudes/solicitudes.ts`
- `src/app/solicitudes/components/pronunciamiento-detalle/pronunciamiento-detalle.ts`
- `src/app/solicitudes/models/pronunciamiento-dialog-data.model.ts`
- `src/app/solicitudes/models/pronunciamiento.model.ts`
- `src/app/solicitudes/services/pronunciamiento-dialog.service.ts`
- `src/app/solicitudes/services/pronunciamientos.service.ts`
