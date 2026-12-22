# Contentful — contrato de contenidos

[Inicio](../README.md)

Fuente del esquema: exportación `contentful-models-v6.json`, contrastada con la estructura V8. No es una consulta en vivo al CMS. Entorno `master`, claves CDA independientes para desarrollo y producción; ambas leen las mismas entradas publicadas. No usar Preview ni Management API en Angular.

## Diccionario de campos

Symbol = texto corto; Text = texto largo plano; Integer = entero; Date = fecha; Link Asset = recurso; Array = lista; Location = coordenadas. Los identificadores son contratos técnicos: no renombrarlos ni cambiar tipos sin coordinar código y pruebas. La obligatoriedad corresponde al esquema exportado, no a tolerancias de la interfaz.

### `misionVision`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `tipo` | Symbol | Sí | — |
| `contenido` | Text | Sí | — |
| `orden` | Integer | Sí | — |

### `historia`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `contenido` | Text | Sí | — |
| `imagenes` | Array → Link Asset | No | {"linkMimetypeGroup": ["image"]} |

### `principios`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `nombrePrincipio` | Symbol | Sí | — |
| `imagenPrincipio` | Link → Asset | No | {"linkMimetypeGroup": ["image"]} |
| `contenidoPrincipio` | Text | Sí | — |
| `orden` | Integer | Sí | — |

### `afiliados`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `nombreAfiliado` | Symbol | Sí | — |
| `logo` | Link → Asset | Sí | — |
| `contenido` | Text | Sí | — |

### `consejerias`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `nombreConsejeria` | Symbol | Sí | — |
| `imagenConsejeria` | Link → Asset | Sí | — |
| `descripcionConsejeria` | Text | Sí | — |

### `logo`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `logo` | Link → Asset | Sí | {"linkMimetypeGroup": ["image"]} |

### `noticias`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `titularNoticia` | Symbol | Sí | — |
| `imagenPrincipal` | Link → Asset | Sí | {"linkMimetypeGroup": ["image"]} |
| `contenido` | Text | Sí | — |
| `resumen` | Symbol | Sí | — |
| `fechaPublicacion` | Date | Sí | — |
| `multimedia` | Array → Link Asset | No | — |
| `categoria` | Symbol | Sí | Gobierno Propio, Institucional, Salud, Territorio, Actualidad, Cultura, Educación, Medio Ambiente, Derechos Humanos, Comunidad, Mujer y Familia, Juventud, Economía Propia, Deporte y Recreación, Convocatorias |

### `videoteca`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `tituloVideo` | Symbol | Sí | — |
| `urlVideo` | Symbol | Sí | — |
| `descripcionVideo` | Symbol | No | — |

### `fototeca`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `nombreActividad` | Symbol | Sí | — |
| `contenidoFototeca` | Link → Asset | Sí | — |
| `descripcionFototeca` | Text | Sí | — |
| `autorFotografia` | Symbol | No | — |

### `pronunciamientos`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `nombrePronunciamiento` | Symbol | Sí | — |
| `imagenPronunciamiento` | Link → Asset | Sí | — (sin restricción MIME declarada) |

### `presentacionHome`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `titulo` | Symbol | Sí | — |
| `contenido` | Text | Sí | — |
| `bannerIzquierdo` | Link → Asset | Sí | {"linkMimetypeGroup": ["image"]} |
| `bannerDerecho` | Link → Asset | Sí | {"linkMimetypeGroup": ["image"]} |
| `cantidadCabildos` | Symbol | Sí | — |
| `cantidadMunicipios` | Symbol | Sí | — |
| `poblacionIndigena` | Symbol | Sí | — |

### `emisoras` (nuevo Content Type propuesto)

| Campo | Tipo | Obligatorio | Uso en la interfaz |
|---|---|---|---|
| `nombreEmisora` | Symbol | Sí | Nombre visible de la emisora |
| `logoEmisora` | Link → Asset | No | Logo de la emisora; se muestra un icono alternativo si falta |
| `urlEmisora` | Symbol | Sí | Enlace externo que abre al hacer clic en la tarjeta |
| `ubicacion` | Symbol | No | Ciudad, municipio o territorio |
| `orden` | Integer | No | Orden ascendente de las tarjetas |
| `activa` | Boolean | No | Permite ocultar una emisora; si no tiene valor, se considera activa |

El componente Angular `EmisorasTerritorio` consume las entradas publicadas de este Content Type desde la página de contacto. Publicar también el Asset del logo. El enlace se normaliza a HTTPS y las entradas con URL inválida no se muestran. Se recomienda configurar `activa` con valor predeterminado `true` y `orden` con valor predeterminado `0`.

### `informacionContacto`

| Campo | Tipo | Obligatorio | Restricciones declaradas |
|---|---|---|---|
| `nombreInstitucional` | Symbol | Sí | — |
| `direccion` | Symbol | Sí | — |
| `telefono` | Symbol | Sí | — |
| `correosElectronicos` | Array → Symbol | No | — |
| `horarioAtencion` | Text | No | — |
| `ubicacion` | Location | No | — |
| `urlFacebook` | Symbol | No | — |
| `urlInstagram` | Symbol | No | — |
| `urlX` | Symbol | No | — |
| `urlYoutube` | Symbol | No | — |

## Reglas editoriales y consumo

Inicio usa presentación y banners; el esquema exige ambos banners aunque la interfaz tolera ausencias. Logo e información de contacto seleccionan una entrada reciente; mantener una única entrada institucional vigente evita ambigüedad. Historia admite varias fotografías. Fototeca usa una fotografía por entrada. Consejerías utiliza la imagen oficial con nombre, consejero y vigencia; no existen campos separados para esos datos. Pronunciamientos utiliza nombre y un recurso Asset obligatorio. La interfaz admite imágenes y documentos PDF; la exportación del modelo no declara una restricción MIME para `imagenPronunciamiento`. Noticias usa fecha editorial y categoría predefinida; multimedia adicional es opcional. Videoteca utiliza enlaces YouTube compatibles, no archivos de video subidos directamente.

Publicar también los recursos enlazados. Los borradores no se entregan por CDA; una edición sin publicar conserva la versión publicada anterior. La propagación está sujeta a caché. Las cuotas son compartidas por las claves del mismo espacio/plan según las condiciones del proveedor.
