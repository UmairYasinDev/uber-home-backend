import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { AuthenticatedRequest } from '../interfaces/authenticated-request.interface';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const correlationId =
      (req.headers['x-correlation-id'] as string) || randomUUID();
    (req as AuthenticatedRequest).correlationId = correlationId;
    res.setHeader('X-Correlation-ID', correlationId);
    next();
  }
}
