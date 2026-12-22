import * as migration_20261029_214852_initial from './20261029_214852_initial';
import * as migration_20261222_204620_add_facebook_social_platform from './20261222_204620_add_facebook_social_platform';

export const migrations = [
  {
    up: migration_20261029_214852_initial.up,
    down: migration_20261029_214852_initial.down,
    name: '20261029_214852_initial',
  },
  {
    up: migration_20261222_204620_add_facebook_social_platform.up,
    down: migration_20261222_204620_add_facebook_social_platform.down,
    name: '20261222_204620_add_facebook_social_platform'
  },
];
