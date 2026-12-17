export interface ContentfulConfig {
  readonly spaceId: string;
  readonly accessToken: string;
  readonly environmentId: string;
}

export interface EmailjsConfig {
  readonly serviceId: string;
  readonly templateId: string;
  readonly publicKey: string;
  readonly recaptchaSiteKey: string;
}

export interface Environment {
  readonly production: boolean;
  readonly contentful: ContentfulConfig;
  readonly emailjs: EmailjsConfig;
}
