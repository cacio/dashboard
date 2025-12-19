import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { FileText, Loader2, Download, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

interface Nfe {
  id: string;
  numero: number;
  serie: string;
  dataEmissao: string;
  valorTotal: number;
  empresa: {
    nome: string;
    cnpj: string;
  };
  fornecedor: {
    nome: string;
    cnpj: string;
  };
  situacao: string;
  protocolo?: string;
  chaveAcesso?: string;
}

interface Empresa {
  id: string;
  xnome: string;
  cnpj: string;
}

interface Usuario {
  id: string;
  nome: string;
  email: string;
}

export default function RelatorioNfe() {
  const [nfes, setNfes] = useState<Nfe[]>([]);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(true);

  const [filters, setFilters] = useState({
    empresaId: '',
    usuarioId: '',
    dataInicial: '',
    dataFinal: '',
    situacao: '',
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [empresasRes, usuariosRes] = await Promise.all([
        api.getEmpresas(),
        api.getUsuarios(),
      ]);

      if (empresasRes.success && empresasRes.data) {
        setEmpresas(empresasRes.data);
      }
      if (usuariosRes.success && usuariosRes.data) {
        setUsuarios(usuariosRes.data);
      }
    } catch (error) {
      toast.error('Erro ao carregar dados iniciais');
    }
  };

  const loadRelatorio = async (page = 1) => {
    try {
      setIsLoading(true);
      const response = await api.getRelatorioNfe({
        ...filters,
        page,
        limit: pagination.limit,
      });

      if (response.success && response.data) {
        setNfes(response.data);
        if ((response as any).pagination) {
          setPagination((response as any).pagination);
        }
      }
    } catch (error) {
      toast.error('Erro ao carregar relatório');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = () => {
    loadRelatorio(1);
  };

  const handleExport = (format: 'excel' | 'pdf') => {
    try {
      api.exportRelatorioNfe(format, filters);
      toast.success(`Exportando relatório em ${format.toUpperCase()}...`);
    } catch (error) {
      toast.error('Erro ao exportar relatório');
    }
  };

  const handlePageChange = (newPage: number) => {
    loadRelatorio(newPage);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getSituacaoBadge = (situacao: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'Autorizada': 'default',
      'Cancelada': 'secondary',
      'Rejeitada': 'destructive',
      'Denegada': 'destructive',
      'Emitida': 'outline',
    };

    return (
      <Badge variant={variants[situacao] || 'outline'}>
        {situacao}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Relatório de NF-e</h1>
          <p className="text-muted-foreground mt-1">
            Consulte e exporte as notas fiscais emitidas
          </p>
        </div>
        
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="w-4 h-4 mr-2" />
          {showFilters ? 'Ocultar' : 'Mostrar'} Filtros
        </Button>
      </div>

      {/* Filtros */}
      {showFilters && (
        <Card>
          <CardHeader>
            <CardTitle>Filtros</CardTitle>
            <CardDescription>
              Refine sua busca usando os filtros abaixo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="empresaId">Empresa</Label>
                <select
                  id="empresaId"
                  name="empresaId"
                  value={filters.empresaId}
                  onChange={handleFilterChange}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  <option value="">Todas as empresas</option>
                  {empresas.map((empresa) => (
                    <option key={empresa.id} value={empresa.id}>
                      {empresa.xnome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="usuarioId">Usuário/Vendedor</Label>
                <select
                  id="usuarioId"
                  name="usuarioId"
                  value={filters.usuarioId}
                  onChange={handleFilterChange}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  <option value="">Todos os usuários</option>
                  {usuarios.map((usuario) => (
                    <option key={usuario.id} value={usuario.id}>
                      {usuario.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="situacao">Situação</Label>
                <select
                  id="situacao"
                  name="situacao"
                  value={filters.situacao}
                  onChange={handleFilterChange}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  <option value="">Todas as situações</option>
                  <option value="autorizada">Autorizada</option>
                  <option value="cancelada">Cancelada</option>
                  <option value="rejeitada">Rejeitada</option>
                  <option value="denegada">Denegada</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dataInicial">Data Inicial</Label>
                <Input
                  id="dataInicial"
                  name="dataInicial"
                  type="date"
                  value={filters.dataInicial}
                  onChange={handleFilterChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dataFinal">Data Final</Label>
                <Input
                  id="dataFinal"
                  name="dataFinal"
                  type="date"
                  value={filters.dataFinal}
                  onChange={handleFilterChange}
                />
              </div>

              <div className="flex items-end gap-2">
                <Button onClick={handleSearch} className="flex-1">
                  <Filter className="w-4 h-4 mr-2" />
                  Buscar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resultados */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Resultados</CardTitle>
              <CardDescription>
                {pagination.total > 0
                  ? `${pagination.total} NF-e encontrada(s)`
                  : 'Nenhuma NF-e encontrada'}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExport('excel')}
                disabled={nfes.length === 0}
              >
                <Download className="w-4 h-4 mr-2" />
                Excel
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExport('pdf')}
                disabled={nfes.length === 0}
              >
                <Download className="w-4 h-4 mr-2" />
                PDF
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : nfes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Nenhuma NF-e encontrada</p>
              <p className="text-sm mt-2">Use os filtros para buscar notas fiscais</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-semibold text-sm text-muted-foreground">
                        Número/Série
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-muted-foreground">
                        Data/Hora
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-muted-foreground">
                        Empresa
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-muted-foreground">
                        Fornecedor
                      </th>
                      <th className="text-right py-3 px-4 font-semibold text-sm text-muted-foreground">
                        Valor Total
                      </th>
                      <th className="text-center py-3 px-4 font-semibold text-sm text-muted-foreground">
                        Situação
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {nfes.map((nfe) => (
                      <tr key={nfe.id} className="border-b border-border hover:bg-accent transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-medium text-foreground">
                            {nfe.numero}/{nfe.serie}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">
                          {formatDate(nfe.dataEmissao)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm">
                            <div className="font-medium text-foreground">{nfe.empresa.nome}</div>
                            <div className="text-muted-foreground">{nfe.empresa.cnpj}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm">
                            <div className="font-medium text-foreground">{nfe.fornecedor.nome}</div>
                            <div className="text-muted-foreground">{nfe.fornecedor.cnpj}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-foreground">
                          {formatCurrency(nfe.valorTotal)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {getSituacaoBadge(nfe.situacao)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Paginação */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <p className="text-sm text-muted-foreground">
                    Página {pagination.page} de {pagination.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={pagination.page === 1}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={pagination.page === pagination.totalPages}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
