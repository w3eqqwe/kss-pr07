import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { User } from '../users/user.model.js';
import type { Request } from 'express';
export type AuthRequest = Request & { user?: User; requestId?: string };
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): User => ctx.switchToHttp().getRequest<AuthRequest>().user as User);
