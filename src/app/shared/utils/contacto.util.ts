import type {
  RedSocial,
  RedSocialTipo,
  UbicacionContacto,
} from '../models/informacion-contacto.model';

interface ConfiguracionRedSocial {
  readonly nombre: string;
  readonly icono: string;
  readonly hosts: readonly string[];
}

const REDES_SOCIALES: Readonly<Record<RedSocialTipo, ConfiguracionRedSocial>> = {
  facebook: {
    nombre: 'Facebook',
    icono: 'bi-facebook',
    hosts: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.com', 'www.fb.com'],
  },
  instagram: {
    nombre: 'Instagram',
    icono: 'bi-instagram',
    hosts: ['instagram.com', 'www.instagram.com'],
  },
  x: {
    nombre: 'X',
    icono: 'bi-twitter-x',
    hosts: ['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com', 'mobile.twitter.com'],
  },
  youtube: {
    nombre: 'YouTube',
    icono: 'bi-youtube',
    hosts: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'],
  },
};

export function normalizarTextoOpcional(value: string | null | undefined): string | null {
  return value?.trim() || null;
}

export function normalizarTelefono(value: string | null | undefined): string | null {
  const texto = normalizarTextoOpcional(value);

  if (!texto) {
    return null;
  }

  const telefono = texto.replace(/[\s().-]/g, '');

  if (!/^\+?\d{7,15}$/.test(telefono)) {
    return null;
  }

  return telefono;
}

export function normalizarCorreos(values: readonly string[] | null | undefined): readonly string[] {
  const correos = new Set<string>();
  const encontrados = new Set<string>();

  for (const value of values ?? []) {
    const correo = value.trim();

    if (
      correo.length > 254 ||
      !/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(correo)
    ) {
      continue;
    }

    const clave = correo.toLowerCase();

    if (!encontrados.has(clave)) {
      encontrados.add(clave);
      correos.add(correo);
    }
  }

  return [...correos];
}

export function crearRedSocial(
  tipo: RedSocialTipo,
  value: string | null | undefined,
): RedSocial | null {
  const texto = normalizarTextoOpcional(value);

  if (!texto) {
    return null;
  }

  const configuracion = REDES_SOCIALES[tipo];

  try {
    const url = new URL(texto);

    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.port ||
      !configuracion.hosts.includes(url.hostname.toLowerCase())
    ) {
      return null;
    }

    return {
      tipo,
      nombre: configuracion.nombre,
      url: url.href,
      icono: configuracion.icono,
    };
  } catch {
    return null;
  }
}

export function normalizarUbicacion(
  value: UbicacionContacto | null | undefined,
): UbicacionContacto | null {
  if (!value) {
    return null;
  }

  const { lat, lon } = value;

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return null;
  }

  return { lat, lon };
}

export function crearUrlGoogleMaps(ubicacion: UbicacionContacto | null | undefined): string | null {
  const coordenadas = normalizarUbicacion(ubicacion);

  if (!coordenadas) {
    return null;
  }

  const query = encodeURIComponent(`${coordenadas.lat},${coordenadas.lon}`);

  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
