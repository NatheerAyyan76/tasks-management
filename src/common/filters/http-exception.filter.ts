import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch() 
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number;
    let message: string;

    if (exception instanceof HttpException) {
      status = exception.getStatus();

      const responseBody = exception.getResponse();

      message =
        typeof responseBody === 'string'
          ? responseBody
          : (responseBody as any).message ?? 'Something went wrong';

      if (Array.isArray(message)) {
        message = message.join(', ');
      }
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Internal server error';

      console.error('Unexpected error:', exception);
    }

    response.status(status).json({
      success: false,
      error: {
        code: status,
        message,
        path: request.url,
        timestamp: new Date().toISOString(),
      },
    });
  }
}
