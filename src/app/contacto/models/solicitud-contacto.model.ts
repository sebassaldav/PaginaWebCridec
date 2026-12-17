export interface SolicitudContacto {
  readonly nombreCompleto: string;
  readonly correoElectronico: string;
  readonly telefono: string;
  readonly asunto: string;
  readonly mensaje: string;
  readonly aceptaTratamientoDatos: boolean;
}

export interface SolicitudContactoEnvio extends SolicitudContacto {
  readonly captchaToken: string;
}

export interface ResultadoEnvioContacto {
  readonly status: number;
  readonly text: string;
}

export const CONTACTO_LIMITES = {
  nombreCompleto: {
    min: 3,
    max: 120,
  },
  correoElectronico: {
    max: 254,
  },
  telefono: {
    max: 30,
  },
  asunto: {
    min: 5,
    max: 150,
  },
  mensaje: {
    min: 10,
    max: 3000,
  },
} as const;
