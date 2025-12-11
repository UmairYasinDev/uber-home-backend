import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../interfaces/authenticated-request.interface';

interface JwtPayload {
  tenantId?: string;
  [key: string]: any;
}

@Injectable()
export class TenantContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        // Simple decode without verification (verification happens in Guard)
        const base64Url = token.split('.')[1];
        if (base64Url) {
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const payloadStr = Buffer.from(base64, 'base64').toString('utf8');
          const payload = JSON.parse(payloadStr) as JwtPayload;

          if (payload.tenantId) {
            (req as AuthenticatedRequest).tenantId = payload.tenantId;
          }
        }
      } catch {
        // Ignore invalid tokens here, let AuthGuard handle it
      }
    }
    next();
  }
}
