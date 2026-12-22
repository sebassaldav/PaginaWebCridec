# Manual de administración de contenidos

[Inicio](../README.md) · Guía para personal editorial, sin programación.

## Acceso y publicación

1. Ingresar a https://app.contentful.com/ con la cuenta autorizada.
2. Seleccionar el espacio CRIDEC y entorno master.
3. Abrir Content y elegir el tipo de contenido.
4. Crear o editar la entrada; completar los campos obligatorios.
5. Para imágenes o documentos PDF, seleccionar un recurso existente o cargarlo en Media, asignar título y descripción y publicarlo. En Pronunciamientos se admiten imágenes y PDF; se recomienda PDF cuando el contenido sea un documento de varias páginas.
6. Guardar como borrador para revisión o seleccionar Publish para publicar.
7. Abrir https://pagina-cridec.web.app y recargar la sección correspondiente.

Los nombres de botones pueden variar según idioma o versión de la consola. No modificar Content model, API keys ni configuración técnica. No publicar datos privados ni imágenes sin autorización.

## Guía por sección

| Sección | Qué hacer |
|---|---|
| Inicio | Editar la presentación vigente, título, texto, cifras y banners izquierdo/derecho; publicar |
| Misión y visión | Editar cada entrada, conservar tipo y orden |
| Historia | Actualizar texto largo y fotografías; mantener secuencia editorial |
| Principios | Registrar nombre, descripción, orden e imagen opcional |
| Afiliados | Registrar nombre, logo y descripción completa |
| Consejerías | Cargar imagen oficial con nombre, consejero y vigencia; añadir descripción |
| Logo | Actualizar el recurso de la entrada institucional vigente |
| Noticias | Crear titular, resumen corto, contenido largo, imagen principal, fecha y categoría; añadir multimedia si aplica |
| Pronunciamientos | Crear el nombre y cargar una imagen legible o un documento PDF del pronunciamiento; publicar ambos recursos y la entrada |
| Videoteca | Copiar enlace de YouTube, añadir título y descripción opcional |
| Fototeca | Crear una entrada por fotografía con actividad, descripción y autor opcional |
| Contacto | Actualizar nombre institucional, dirección, teléfono, correos, horario, ubicación y enlaces sociales |

## Ejemplo: publicar una noticia

Seleccionar Noticias → Add entry. Escribir un titular descriptivo y un resumen breve; pegar el cuerpo como texto plano con saltos de párrafo. Seleccionar imagen principal y publicar el recurso. Elegir fecha de publicación y categoría de la lista. Guardar, revisar ortografía y publicar. Verificar en Noticias y, si corresponde por fecha, en Inicio. No pegar HTML ni utilizar campos para información confidencial.

## Correcciones y retiro

Editar una entrada y volver a publicar para corregirla. Unpublish retira la versión pública; archivar o eliminar solo con autorización y tras verificar referencias. No eliminar imágenes compartidas sin revisar qué entradas las usan. No duplicar entradas únicas de logo, presentación o contacto.

## Si no aparece un cambio

Confirmar espacio y entorno, estado Published de entrada y recursos, campos completos y fecha/categoría. Recargar la página y esperar propagación de caché. Si continúa, informar al responsable técnico indicando sección, título, hora y captura sin credenciales. No es necesario ejecutar comandos ni desplegar Firebase para cambios editoriales.

Consultar [diccionario de campos](CONTENTFUL.md) para los nombres técnicos.
