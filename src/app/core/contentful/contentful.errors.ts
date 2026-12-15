export class ContentfulConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ContentfulConfigurationError';
  }
}
