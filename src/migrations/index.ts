import * as migration_20261105_140630_initial from './20261105_140630_initial';
import * as migration_20261112_035039_client_handover from './20261112_035039_client_handover';

export const migrations = [
  {
    up: migration_20261105_140630_initial.up,
    down: migration_20261105_140630_initial.down,
    name: '20261105_140630_initial',
  },
  {
    up: migration_20261112_035039_client_handover.up,
    down: migration_20261112_035039_client_handover.down,
    name: '20261112_035039_client_handover'
  },
];
