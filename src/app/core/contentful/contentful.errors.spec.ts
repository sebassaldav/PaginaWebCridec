import {
  ContentfulConfigurationError,
  getContentfulErrorMessage
} from './contentful.errors';

describe('Contentful errors', () => {

  it('should handle configuration errors', () => {

    const error = new ContentfulConfigurationError(
      'Missing accessToken'
    );

    expect(
      getContentfulErrorMessage(error)
    ).toBe(
      'El servicio de contenidos no está disponible.'
    );
  });

  it('should handle bad request errors', () => {

    expect(
      getContentfulErrorMessage({ status: 400 })
    ).toBe(
      'No fue posible consultar la información solicitada.'
    );
  });

  it('should handle unauthorized errors', () => {

    expect(
      getContentfulErrorMessage({ status: 401 })
    ).toBe(
      'El servicio de contenidos no está disponible.'
    );
  });

  it('should handle forbidden errors', () => {

    expect(
      getContentfulErrorMessage({ status: 403 })
    ).toBe(
      'El servicio de contenidos no está disponible.'
    );
  });

  it('should handle not found errors', () => {

    expect(
      getContentfulErrorMessage({ status: 404 })
    ).toBe(
      'La información solicitada no está disponible.'
    );
  });

  it('should handle rate limit errors', () => {

    expect(
      getContentfulErrorMessage({ status: 429 })
    ).toBe(
      'El servicio está ocupado. Inténtalo nuevamente más tarde.'
    );
  });

  it('should handle server errors', () => {

    expect(
      getContentfulErrorMessage({ status: 503 })
    ).toBe(
      'El servicio de contenidos presenta problemas temporales.'
    );
  });

  it('should support statusCode properties', () => {

    expect(
      getContentfulErrorMessage({ statusCode: 404 })
    ).toBe(
      'La información solicitada no está disponible.'
    );
  });

  it('should support nested response status', () => {

    expect(
      getContentfulErrorMessage({
        response: {
          status: 429
        }
      })
    ).toBe(
      'El servicio está ocupado. Inténtalo nuevamente más tarde.'
    );
  });

  it('should handle unknown errors', () => {

    expect(
      getContentfulErrorMessage(new Error('Network error'))
    ).toBe(
      'No fue posible cargar la información. Inténtalo nuevamente.'
    );
  });

  it('should handle null errors', () => {

    expect(
      getContentfulErrorMessage(null)
    ).toBe(
      'No fue posible cargar la información. Inténtalo nuevamente.'
    );
  });
});
