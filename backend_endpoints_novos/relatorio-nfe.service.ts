import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/datrabase/PrismaService';
import { Response } from 'express';

interface RelatorioFilters {
  empresaId?: string;
  usuarioId?: string;
  dataInicial?: Date;
  dataFinal?: Date;
  situacao?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class RelatorioNfeService {
  constructor(private prisma: PrismaService) {}

  async getRelatorio(filters: RelatorioFilters) {
    try {
      const { empresaId, usuarioId, dataInicial, dataFinal, situacao, page = 1, limit = 50 } = filters;

      const where: any = {};

      if (empresaId) {
        where.idemp = empresaId;
      }

      if (dataInicial || dataFinal) {
        where.nfe_dtemis = {};
        if (dataInicial) {
          where.nfe_dtemis.gte = dataInicial;
        }
        if (dataFinal) {
          where.nfe_dtemis.lte = dataFinal;
        }
      }

      // Para filtrar por usuário, precisamos buscar através da empresa vinculada
      if (usuarioId) {
        const empresasDoUsuario = await this.prisma.usuarioEmpresa.findMany({
          where: { usuarioId },
          select: { empresaId: true }
        });

        const empresaIds = empresasDoUsuario.map(ue => ue.empresaId);
        
        if (empresaIds.length > 0) {
          where.idemp = { in: empresaIds };
        } else {
          // Se usuário não tem empresas vinculadas, retorna vazio
          return {
            success: true,
            data: [],
            pagination: {
              total: 0,
              page,
              limit,
              totalPages: 0
            }
          };
        }
      }

      const skip = (page - 1) * limit;

      const [nfes, total] = await Promise.all([
        this.prisma.nfe.findMany({
          where,
          include: {
            empresa: {
              select: {
                id: true,
                xnome: true,
                xfant: true,
                cnpj: true
              }
            },
            fornecedor: {
              select: {
                codigo: true,
                xnome: true,
                cnpj: true
              }
            },
            nfe_evento: {
              orderBy: {
                data_evento: 'desc'
              },
              take: 1
            }
          },
          orderBy: {
            nfe_dtemis: 'desc'
          },
          skip,
          take: limit
        }),
        this.prisma.nfe.count({ where })
      ]);

      // Formatar dados para o relatório
      const dados = nfes.map(nfe => {
        const ultimoEvento = nfe.nfe_evento[0];
        let situacaoNfe = 'Emitida';

        if (ultimoEvento) {
          const cstat = ultimoEvento.cstat;
          if (cstat === '100' || cstat === '150') {
            situacaoNfe = 'Autorizada';
          } else if (cstat === '101' || cstat === '135') {
            situacaoNfe = 'Cancelada';
          } else if (cstat?.startsWith('2') || cstat?.startsWith('3')) {
            situacaoNfe = 'Rejeitada';
          } else if (cstat === '110' || cstat === '301' || cstat === '302')) {
            situacaoNfe = 'Denegada';
          }
        }

        // Filtrar por situação se fornecido
        if (situacao && situacaoNfe.toLowerCase() !== situacao.toLowerCase()) {
          return null;
        }

        return {
          id: nfe.id,
          numero: nfe.nfe_numeracao,
          serie: nfe.nfe_serie,
          dataEmissao: nfe.nfe_dtemis,
          valorTotal: nfe.nfe_total_nota,
          empresa: {
            id: nfe.empresa?.id,
            nome: nfe.empresa?.xnome,
            nomeFantasia: nfe.empresa?.xfant,
            cnpj: nfe.empresa?.cnpj
          },
          fornecedor: {
            codigo: nfe.fornecedor?.codigo,
            nome: nfe.fornecedor?.xnome,
            cnpj: nfe.fornecedor?.cnpj
          },
          situacao: situacaoNfe,
          protocolo: ultimoEvento?.protocolo,
          chaveAcesso: ultimoEvento?.chave_acesso
        };
      }).filter(item => item !== null);

      const totalPages = Math.ceil(total / limit);

      return {
        success: true,
        data: dados,
        pagination: {
          total,
          page,
          limit,
          totalPages
        }
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  async exportToExcel(filters: RelatorioFilters, res: Response) {
    try {
      // Buscar todos os dados sem paginação
      const result = await this.getRelatorio({ ...filters, page: 1, limit: 999999 });

      if (!result.success) {
        return res.status(400).json(result);
      }

      // Aqui você pode usar uma biblioteca como 'exceljs' ou 'xlsx' para gerar o Excel
      // Por simplicidade, vou retornar CSV
      const dados = result.data;
      
      let csv = 'Número;Série;Data Emissão;Valor Total;Empresa;CNPJ Empresa;Fornecedor;CNPJ Fornecedor;Situação;Protocolo;Chave de Acesso\n';
      
      dados.forEach((nfe: any) => {
        csv += `${nfe.numero};${nfe.serie};${nfe.dataEmissao};${nfe.valorTotal};${nfe.empresa?.nome || ''};${nfe.empresa?.cnpj || ''};${nfe.fornecedor?.nome || ''};${nfe.fornecedor?.cnpj || ''};${nfe.situacao};${nfe.protocolo || ''};${nfe.chaveAcesso || ''}\n`;
      });

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio-nfe.csv');
      return res.send('\uFEFF' + csv); // BOM para UTF-8

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  async exportToPdf(filters: RelatorioFilters, res: Response) {
    try {
      // Buscar todos os dados sem paginação
      const result = await this.getRelatorio({ ...filters, page: 1, limit: 999999 });

      if (!result.success) {
        return res.status(400).json(result);
      }

      // Aqui você pode usar uma biblioteca como 'pdfkit' ou 'puppeteer' para gerar o PDF
      // Por simplicidade, vou retornar uma mensagem indicando que precisa implementar
      return res.status(501).json({
        success: false,
        message: 'Exportação para PDF requer instalação de biblioteca adicional (pdfkit ou puppeteer)'
      });

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}
