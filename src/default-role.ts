import { defineApplicationRole, SystemPermissionFlag } from 'twenty-sdk/define';

import {
  APP_DISPLAY_NAME,
  DEFAULT_ROLE_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineApplicationRole({
  universalIdentifier: DEFAULT_ROLE_UNIVERSAL_IDENTIFIER,
  label: `${APP_DISPLAY_NAME} default function role`,
  description: `${APP_DISPLAY_NAME} default function role`,
  canReadAllObjectRecords: true,
  canUpdateAllObjectRecords: true,
  canSoftDeleteAllObjectRecords: true,
  canDestroyAllObjectRecords: false,
  permissionFlagUniversalIdentifiers: [
    SystemPermissionFlag.SEND_EMAIL_TOOL,
    SystemPermissionFlag.CREATE_CALENDAR_EVENT_TOOL,
  ],
  canBeAssignedToUsers: false,
  canBeAssignedToApiKeys: false,
  canBeAssignedToAgents: false,
});
