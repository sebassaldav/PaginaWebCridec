import { Environment } from './environment.model';

export const environment: Environment = {
  production: false,
  contentful: {
    spaceId: '',
    accessToken: '',
    environmentId: 'master',
  },
  emailjs: {
    serviceId: '',

    templateId: '',

    publicKey: '',

    recaptchaSiteKey: '',
  },
};
