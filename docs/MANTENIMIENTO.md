# Mantenimiento y operación

[Inicio](../README.md)

## Rutina operativa

Revisar periódicamente disponibilidad, HTTPS, rutas, carga de contenidos, recepción de solicitudes, cuotas y acceso de administradores. Mantener cuentas institucionales con autenticación multifactor y permisos mínimos. Registrar cambios de configuración y conservar respaldo seguro de contenidos y configuración administrativa; no guardar secretos en Git. Verificar restauración de respaldos según las capacidades del proveedor.

## Cuotas y costos

La entrega usa planes gratuitos. El panel EmailJS mostraba 200 solicitudes mensuales de referencia; las cuotas de todos los proveedores pueden cambiar y deben verificarse en sus paneles. Dos claves CDA no duplican la cuota del espacio. Monitorizar consumo y errores 429. No activar facturación ni ampliar planes sin autorización.

## Diagnóstico

| Síntoma | Comprobación y acción |
|---|---|
| Contenido vacío | Revisar entradas publicadas, recursos y filtros |
| Contentful 401/403 | Revisar CDA, espacio, entorno y permisos |
| 429 | Revisar cuotas y límites; evitar reintentos masivos |
| Ruta directa no carga | Revisar public y rewrites de firebase.json |
| CAPTCHA no carga | Revisar site key, dominio autorizado, red y bloqueadores |
| EmailJS 400 | Revisar plantilla, parámetros y CAPTCHA |
| EmailJS 401/403 | Revisar configuración de cuenta, servicio y claves |
| EmailJS 5xx | Consultar estado del proveedor y reintentar de forma controlada |
| Correo no recibido | Revisar historial EmailJS, Gmail, spam y destinatario; evitar duplicados |
| Imagen ausente | Revisar recurso publicado, formato y URL |

## Dependencias

```powershell
npm audit --omit=dev
npm audit
npm outdated
```

Última auditoría previa a entrega: producción 0 hallazgos; completa 24 (16 moderados, 8 altos, 0 críticos). No equivale a certificación de seguridad. Actualizar en rama separada, revisar compatibilidad y lockfile, ejecutar pruebas y build. Evitar `npm audit fix --force` sin análisis. Se observó un fallo Arborist edgesOut con npm 10.9.3 durante actualizaciones; se utilizó temporalmente npm 11.21.3 para actualizar Vitest, sin cambiar npm global.

Advertencias conocidas: Sass @import de Bootstrap, CommonJS de Contentful, presupuesto inicial 500 kB superado (579 kB), Home 7,27 kB e Institucional 7,64 kB sobre advertencia 4 kB. Advertencias de eventos no pasivos, tareas largas y CSP report-only se observaron en navegador; no se identificó bloqueo funcional. Investigar si se reproducen con impacto.

## Seguridad y datos personales

La aplicación CSR expone credenciales cliente; nunca incorporar secretos administrativos. La lista de dominios EmailJS no pudo habilitarse en el plan utilizado; reCAPTCHA verificado por proveedor y destinatario fijo reducen riesgo, pero no sustituyen restricción de origen. Honeypot y validación local son controles complementarios, no garantías contra abuso. Monitorizar consumo y revocar claves comprometidas. La opción de no guardar datos privados en EmailJS no elimina mensajes recibidos en Gmail.

El formulario está habilitado para revisión. Limitar pruebas a participantes autorizados y datos de prueba; la política institucional de tratamiento de datos requiere aprobación antes de difusión definitiva. Restringir acceso a correos, definir retención y eliminación conforme a dicha política. Noindex no es autenticación. No publicar información privada en Contentful.
