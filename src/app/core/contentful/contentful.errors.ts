export class ContentfulConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ContentfulConfigurationError';
  }
}

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getHttpStatus(error: unknown): number | undefined {

  if (!isRecord(error)) {
    return undefined;
  }

  if (typeof error['status'] === 'number') {
    return error['status'];
  }

  if (typeof error['statusCode'] === 'number') {
    return error['statusCode'];
  }

  const response = error['response'];

  if (
    isRecord(response) &&
    typeof response['status'] === 'number'
  ) {
    return response['status'];
  }

  return undefined;
}

export function getContentfulErrorMessage(
  error: unknown
): string {

  if (error instanceof ContentfulConfigurationError) {
    return 'El servicio de contenidos no está disponible.';
  }

  const status = getHttpStatus(error);

  switch (status) {

    case 400:
      return 'No fue posible consultar la información solicitada.';

    case 401:
    case 403:
      return 'El servicio de contenidos no está disponible.';

    case 404:
      return 'La información solicitada no está disponible.';

    case 429:
      return 'El servicio está ocupado. Inténtalo nuevamente más tarde.';

    default:

      if (status !== undefined && status >= 500) {
        return 'El servicio de contenidos presenta problemas temporales.';
      }

      return 'No fue posible cargar la información. Inténtalo nuevamente.';
  }
}
