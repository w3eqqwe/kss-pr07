import { AuthModule } from './auth/auth.module.js';
import { APP_FILTER } from '@nestjs/core';
import { RequestIdMiddleware } from './common/http/request-id.middleware.js';
import { ProblemDetailsFilter } from './common/http/problem-details.filter.js';
import { Module, type NestModule, type MiddlewareConsumer } from '@nestjs/common';
import { APP_INFO, appInfoFactory } from './app-info.js';
import { HealthController } from './health.controller.js';
import { TicketsModule } from './tickets/tickets.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [UsersModule, TicketsModule, AuthModule],
  controllers: [HealthController],
  providers: [{ provide: APP_FILTER, useClass: ProblemDetailsFilter }, { provide: APP_INFO, useFactory: appInfoFactory }],
})
export class AppModule implements NestModule { configure(consumer: MiddlewareConsumer) { consumer.apply(RequestIdMiddleware).forRoutes('*path'); } }
