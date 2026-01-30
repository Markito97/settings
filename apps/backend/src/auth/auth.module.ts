import { Module } from '@nestjs/common';
import { ApiTokenGuard } from './guards/api-token.guard';

@Module({
  providers: [ApiTokenGuard],
  exports: [ApiTokenGuard],
})
export class AuthModule {}
