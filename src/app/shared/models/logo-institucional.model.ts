import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';

export interface LogoInstitucionalSkeleton extends EntrySkeletonType {
  contentTypeId: 'logo';

  fields: {
    logo: EntryFieldTypes.AssetLink;
  };
}
