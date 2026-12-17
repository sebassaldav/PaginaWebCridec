import { Environment } from './environment.model';

export const environment: Environment = {
  production: true,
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
