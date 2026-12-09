import * as migration_20261104_050338_init from './20261104_050338_init';
import * as migration_20261104_051822_media_objectkey from './20261104_051822_media_objectkey';
import * as migration_20261204_100346_notices_faqs from './20261204_100346_notices_faqs';
import * as migration_20261209_000000_media_s3_prefix from './20261209_000000_media_s3_prefix';

export const migrations = [
  {
    up: migration_20261104_050338_init.up,
    down: migration_20261104_050338_init.down,
    name: '20261104_050338_init',
  },
  {
    up: migration_20261104_051822_media_objectkey.up,
    down: migration_20261104_051822_media_objectkey.down,
    name: '20261104_051822_media_objectkey',
  },
  {
    up: migration_20261204_100346_notices_faqs.up,
    down: migration_20261204_100346_notices_faqs.down,
    name: '20261204_100346_notices_faqs'
  },
  {
    up: migration_20261209_000000_media_s3_prefix.up,
    down: migration_20261209_000000_media_s3_prefix.down,
    name: '20261209_000000_media_s3_prefix'
  },
];
