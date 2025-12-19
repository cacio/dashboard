import { Module } from '@nestjs/common';
import { ConfiguracaoNfeController } from './configuracao-nfe.controller';
import { ConfiguracaoNfeService } from './configuracao-nfe.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ConfiguracaoNfeController],
  providers: [ConfiguracaoNfeService],
  exports: [ConfiguracaoNfeService],
})
export class ConfiguracaoNfeModule {}
