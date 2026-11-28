import { CurrentUser } from '../auth/current-user.decorator.js';
import { Roles } from '../auth/roles.guard.js';
import type { User } from './user.model.js';
import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Roles('admin')
  @Get()
  findAll() {
    return this.users.findAll();
  }

  @Get('me')
  me(@CurrentUser() user: User) { return user; }
  @Get(':userId')
  findOne(@Param('userId', ParseIntPipe) userId: number) {
    return this.users.findOne(userId);
  }
}
