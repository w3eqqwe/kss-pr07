import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { UsersService } from '../users/users.service.js';
import type { User } from '../users/user.model.js';
@Injectable()
export class AuthService {
  private readonly tokens = new Map<string, { user: User; expires: number }>();
  constructor(private readonly users: UsersService) {}
  login(email: string, password: string) {
    const user = this.users.findAll().find(u => u.email === email);
    const passwords = { student: 'student123', teacher: 'teacher123', admin: 'admin123' };
    if (!user || passwords[user.role] !== password) throw new UnauthorizedException('Невірні облікові дані');
    const accessToken = randomUUID();
    this.tokens.set(accessToken, { user, expires: Date.now() + 3600000 });
    return { accessToken, tokenType: 'Bearer', expiresIn: 3600 };
  }
  verify(token: string): User | undefined {
    const session = this.tokens.get(token);
    if (!session || session.expires <= Date.now()) { this.tokens.delete(token); return undefined; }
    return { ...session.user };
  }
}
