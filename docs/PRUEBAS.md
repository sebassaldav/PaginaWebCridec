# Registro de pruebas y aceptación

[Inicio](../README.md) · 17/12/2026 · commit 69861f2.

## Resultados registrados

| Validación | Resultado |
|---|---|
| TypeScript aplicación y pruebas | Sin errores |
| Vitest | 48 suites, 1.019 pruebas aprobadas, 0 fallidas |
| Duración última ejecución | 27,10 s |
| Build producción | 7,038 s; 579,00 kB inicial; transferencia estimada 153,72 kB |
| Emulador | Navegación y contenidos validados |
| Firebase | 51 archivos publicados, Deploy complete |
| Aceptación manual | 47/47 según confirmación del desarrollador |

Estos resultados proceden de los registros de consola y confirmaciones compartidas durante la entrega; no fueron ejecutados nuevamente al redactar este documento. No existe suite E2E automatizada específica.

## Inventario de pruebas unitarias

- `src/app/app.spec.ts`
- `src/app/afiliados/afiliados.spec.ts`
- `src/app/afiliados/components/afiliado-detalle/afiliado-detalle.spec.ts`
- `src/app/afiliados/services/afiliado-dialog.service.spec.ts`
- `src/app/afiliados/services/afiliados.service.spec.ts`
- `src/app/consejerias/consejerias.spec.ts`
- `src/app/consejerias/services/consejerias.service.spec.ts`
- `src/app/contacto/contacto.spec.ts`
- `src/app/contacto/components/formulario-contacto/formulario-contacto.spec.ts`
- `src/app/contacto/components/recaptcha/recaptcha.spec.ts`
- `src/app/contacto/services/recaptcha.service.spec.ts`
- `src/app/core/contentful/contentful.client.spec.ts`
- `src/app/core/contentful/contentful.errors.spec.ts`
- `src/app/core/contentful/contentful.service.spec.ts`
- `src/app/core/emailjs/emailjs.service.spec.ts`
- `src/app/footer/footer.spec.ts`
- `src/app/glosario/glosario.service.spec.ts`
- `src/app/glosario/glosario.spec.ts`
- `src/app/home/home.spec.ts`
- `src/app/home/services/presentacion-home.service.spec.ts`
- `src/app/institucional/institucional.spec.ts`
- `src/app/institucional/services/institucional.service.spec.ts`
- `src/app/multimedia/multimedia.spec.ts`
- `src/app/multimedia/components/fototeca/fototeca.spec.ts`
- `src/app/multimedia/components/videoteca/videoteca.spec.ts`
- `src/app/multimedia/services/fototeca.service.spec.ts`
- `src/app/multimedia/services/videoteca.service.spec.ts`
- `src/app/multimedia/utils/youtube-url.util.spec.ts`
- `src/app/navbar/navbar.spec.ts`
- `src/app/noticias/noticias.spec.ts`
- `src/app/noticias/components/noticia-card/noticia-card.spec.ts`
- `src/app/noticias/components/noticia-detalle/noticia-detalle.spec.ts`
- `src/app/noticias/services/noticia-dialog.service.spec.ts`
- `src/app/noticias/services/noticias.service.spec.ts`
- `src/app/shared/components/logo-institucional/logo-institucional.spec.ts`
- `src/app/shared/components/redes-sociales/redes-sociales.spec.ts`
- `src/app/shared/config/paginator-intl.spec.ts`
- `src/app/shared/operators/request-state.operator.spec.ts`
- `src/app/shared/services/informacion-contacto.service.spec.ts`
- `src/app/shared/services/logo-institucional.service.spec.ts`
- `src/app/shared/utils/contacto.util.spec.ts`
- `src/app/shared/utils/contentful-asset.mapper.spec.ts`
- `src/app/shared/utils/contentful-image.util.spec.ts`
- `src/app/shared/utils/news-category.util.spec.ts`
- `src/app/solicitudes/solicitudes.spec.ts`
- `src/app/solicitudes/components/pronunciamiento-detalle/pronunciamiento-detalle.spec.ts`
- `src/app/solicitudes/services/pronunciamiento-dialog.service.spec.ts`
- `src/app/solicitudes/services/pronunciamientos.service.spec.ts`

## Aceptación manual

Las siguientes comprobaciones fueron marcadas como aprobadas por el desarrollador.

| Ruta | Contenido | Recarga directa |
|---|---|---|
| / | Aprobado | Aprobado |
| /institucional | Aprobado | Aprobado |
| /afiliados | Aprobado | Aprobado |
| /consejerias | Aprobado | Aprobado |
| /solicitudes | Aprobado | Aprobado |
| /noticias | Aprobado | Aprobado |
| /multimedia | Aprobado | Aprobado |
| /contacto | Aprobado | Aprobado |

### Contenidos y componentes (15)

- [x] Logo Navbar/Footer
- [x] Presentación, banners e indicadores
- [x] Últimas noticias
- [x] Misión, visión, historia y principios
- [x] Afiliados y detalles
- [x] Consejerías y descripciones
- [x] Pronunciamientos y detalles
- [x] Noticias, categorías y paginación
- [x] Detalle y multimedia de noticias
- [x] YouTube
- [x] Fototeca y paginación
- [x] Contacto y redes sociales
- [x] Favicon y título
- [x] Visualización móvil
- [x] Sin errores de autenticación Contentful

### Contacto (16)

- [x] Visualización
- [x] Campos obligatorios
- [x] Correo inválido rechazado
- [x] Consentimiento requerido
- [x] CAPTCHA carga en Firebase
- [x] CAPTCHA resuelto
- [x] Bloqueo sin CAPTCHA
- [x] HTTP 200 EmailJS
- [x] Primer correo recibido
- [x] Datos coinciden
- [x] Reply To correcto
- [x] Formulario limpio
- [x] Sin campos rojos tras éxito
- [x] CAPTCHA restablecido
- [x] Segundo correo sin teléfono
- [x] Sin duplicados en la prueba

## Evidencias de recepción

Caso 01: 3:53 p. m., correo con teléfono y mensaje recibido. Caso 02: 3:54 p. m., correo sin teléfono recibido con «No suministrado». Ambas capturas de Gmail muestran plantilla institucional, asunto dinámico, datos del solicitante, fecha y mensaje. Las capturas no se distribuyen en este paquete para evitar divulgar datos de contacto. La evidencia visual confirma recepción; el resto de controles se sustenta en la lista de aceptación reportada.

## Repetición

```powershell
npx ng test --watch=false
npx ng test --watch=false --include src/app/home/home.spec.ts
```

Para cada despliegue, repetir las ocho rutas con recarga directa, comprobar contenidos y ejecutar envíos controlados con y sin teléfono, verificando Gmail. Registrar fecha, commit, resultado y evidencias sin datos personales innecesarios.


## Cambio de visualización de Pronunciamientos (22/12/2026)

Se incorporó soporte para mostrar documentos PDF en el detalle de Pronunciamientos, conservando la visualización optimizada de imágenes. El visor PDF ofrece también un enlace para abrir el documento en una pestaña nueva. La URL incrustada se valida para aceptar únicamente HTTPS desde dominios de entrega de Contentful.

Las pruebas del componente cubren el visor PDF, el enlace externo, el rechazo de dominios ajenos a Contentful y los tipos de archivo no compatibles. Las pruebas de `PronunciamientosService` verifican que el servicio conserva el MIME y la URL de los Assets PDF (sin asumir dimensiones de imagen) y mantiene el mapeo de imágenes. **Las pruebas y el build deben ejecutarse en el entorno local antes de desplegar esta versión**; los resultados históricos de la tabla anterior no representan una ejecución de este cambio.
