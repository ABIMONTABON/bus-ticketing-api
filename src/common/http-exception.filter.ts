import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';

// Produces the "Standard Error Response" format from Laboratory Activity 05:
// { success, statusCode, message, errors[], timestamp }
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    let status = 500;
    let message = 'Internal server error.';
    let errors: string[] = [];

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body: any = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else if (Array.isArray(body.message)) {
        message = 'Validation failed.'; // class-validator errors
        errors = body.message;
      } else {
        message = body.message ?? exception.message;
        errors = body.errors ?? [];
      }
      if (status === 401 && message === 'Unauthorized') {
        message = 'Authentication required.';
        errors = ['Token is missing or expired.'];
      }
      if (status === 429 && /Throttler/i.test(message)) {
        message = 'Too many requests.';
        errors = ['Rate limit exceeded. Try again later.'];
      }
    } else {
      console.error(exception);
    }

    res.status(status).json({
      success: false,
      statusCode: status,
      message,
      errors,
      timestamp: new Date().toISOString(),
    });
  }
}
