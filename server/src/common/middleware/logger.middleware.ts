import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../interfaces/authenticated-request.interface';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const { method, originalUrl } = req;
    const userAgent = req.get('user-agent') || '';
    const start = Date.now();

    res.on('finish', () => {
      const { statusCode } = res;
      const contentLength = res.get('content-length');
      const duration = Date.now() - start;
      const authReq = req as AuthenticatedRequest;
      const correlationId = authReq.correlationId || '';
      const tenantId = authReq.tenantId || '';
      const userId = authReq.user?.id || '';

      this.logger.log(
        `${method} ${originalUrl} ${statusCode} ${contentLength} - ${duration}ms [CorrId:${correlationId}] [Tenant:${tenantId}] [User:${userId}] - ${userAgent}`,
      );
    });

    next();
  }
}
