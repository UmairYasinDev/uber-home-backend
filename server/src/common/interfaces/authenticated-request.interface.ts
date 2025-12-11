import { Request } from 'express';
import { RoleLevel } from '../constants/role-level.enum';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    tenantId?: string;
    roles?: Array<{
      level: RoleLevel;
      permissions?: Array<{ slug: string }>;
    }>;
    [key: string]: any;
  };
  tenantId?: string;
  correlationId?: string;
}
