export interface ContentfulConfig {
  readonly spaceId: string;
  readonly accessToken: string;
  readonly environmentId: string;
}

export interface Environment {
  readonly production: boolean;
  readonly contentful: ContentfulConfig;
}
