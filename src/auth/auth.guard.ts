import { Injectable, UnauthorizedException, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from './auth.service.js';
import { IS_PUBLIC } from './public.decorator.js';
import type { AuthRequest } from './current-user.decorator.js';
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly auth: AuthService) {}
  canActivate(ctx: ExecutionContext): boolean {
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()])) return true;
    const req = ctx.switchToHttp().getRequest<AuthRequest>();
    const match = /^Bearer (\S+)$/i.exec(req.headers.authorization ?? '');
    const user = match ? this.auth.verify(match[1]) : undefined;
    if (!user) throw new UnauthorizedException('Потрібна автентифікація');
    req.user = user;
    return true;
  }
}
