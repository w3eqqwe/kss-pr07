import { Catch, HttpException, Logger, type ExceptionFilter, type ArgumentsHost } from '@nestjs/common';
import type { Response } from 'express';
import type { AuthRequest } from '../../auth/current-user.decorator.js';
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<AuthRequest>();
    const res = ctx.getResponse<Response>();
    const status = exception instanceof HttpException ? exception.getStatus() : 500;
    const titles: Record<number,string> = {400:'Некоректний запит',401:'Не автентифіковано',403:'Доступ заборонено',404:'Не знайдено',409:'Конфлікт стану',422:'Помилка валідації',500:'Внутрішня помилка сервера'};
    let detail = 'Сталася непередбачена помилка. Повідомте ідентифікатор запиту адміністратору.';
    let extra: Record<string,unknown> = {};
    if (exception instanceof HttpException && status < 500) {
      const body = exception.getResponse();
      if (typeof body === 'string') detail = body;
      else { const {message, statusCode: _statusCode, error: _error, ...rest} = body as Record<string,unknown>; detail = Array.isArray(message) ? message.join('; ') : String(message ?? exception.message); extra = rest; }
    }
    if (status === 401) res.setHeader('WWW-Authenticate', 'Bearer realm="helpdesk"');
    if (status >= 500) this.logger.error(`[${req.requestId}] ${status}`, exception instanceof Error ? exception.stack : undefined);
    else this.logger.warn(`${req.method} ${req.path} → ${status} [${req.requestId}]`);
    res.status(status).type('application/problem+json').json({...extra,type:'about:blank',title:titles[status] ?? 'Помилка',status,detail,instance:req.originalUrl,requestId:req.requestId});
  }
}
