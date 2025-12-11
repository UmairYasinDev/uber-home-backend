/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthenticatedRequest } from '../interfaces/authenticated-request.interface';

export interface Response<T> {
  data: T;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  Response<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    return next.handle().pipe(
      map((data: any) => {
        // If the response is already formatted, skip
        if (data && data.success !== undefined && data.meta) {
          return data;
        }

        const response: any = {
          success: true,
          message: 'Operation successful',
          data: data,
          meta: {
            timestamp: new Date().toISOString(),
            requestId: request.correlationId,
          },
        };

        // Handle pagination if data has specific structure
        if (
          data &&
          typeof data === 'object' &&
          'items' in data &&
          'meta' in data
        ) {
          response.data = data.items;
          response.meta = { ...response.meta, ...data.meta };
        }

        return response;
      }),
    );
  }
}
