import { Module } from '@nestjs/common';
import { RelatorioNfeController } from './relatorio-nfe.controller';
import { RelatorioNfeService } from './relatorio-nfe.service';
import { DatabaseModule } from 'src/datrabase/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [RelatorioNfeController],
  providers: [RelatorioNfeService],
  exports: [RelatorioNfeService]
})
export class RelatorioNfeModule {}
