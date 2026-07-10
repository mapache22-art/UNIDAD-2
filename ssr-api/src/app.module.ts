import { Module } from '@nestjs/common';
import { TasksModule } from './task/infrastructure/task.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    TasksModule,
    UserModule
  ],
})
export class AppModule {}
