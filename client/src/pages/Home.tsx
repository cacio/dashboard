import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, FileText, TrendingUp, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Estatisticas {
  totalEmpresas: number;
  totalUsuariosAtivos: number;
  totalNfe: number;
  nfeEsteMes: number;
}

export default function Home() {
  const { user } = useAuth();
  const [estatisticas, setEstatisticas] = useState<Estatisticas>({
    totalEmpresas: 0,
    totalUsuariosAtivos: 0,
    totalNfe: 0,
    nfeEsteMes: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadEstatisticas();
  }, []);

  const loadEstatisticas = async () => {
    try {
      setIsLoading(true);
      const response = await api.getEstatisticas();

      if (response.success && response.data) {
        setEstatisticas(response.data);
      }
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
      toast.error('Erro ao carregar estatísticas do dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const stats = [
    {
      title: 'Empresas Cadastradas',
      value: estatisticas.totalEmpresas,
      icon: Building2,
      description: 'Total de empresas no sistema',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Usuários Ativos',
      value: estatisticas.totalUsuariosAtivos,
      icon: Users,
      description: 'Usuários com acesso ao sistema',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'NF-e Emitidas',
      value: estatisticas.totalNfe,
      icon: FileText,
      description: 'Total de notas fiscais emitidas',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'NF-e Este Mês',
      value: estatisticas.nfeEsteMes,
      icon: TrendingUp,
      description: 'Notas fiscais no mês atual',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Bem-vindo, {user?.nome || 'Usuário'}!
        </h1>
        <p className="text-muted-foreground mt-2">
          Gerencie empresas, usuários e acompanhe as NF-e emitidas
        </p>
      </div>

      {/* Stats Grid */}
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title} className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">
                    {stat.value.toLocaleString('pt-BR')}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/empresas"
              className="p-4 border border-border rounded-lg hover:bg-accent transition-colors"
            >
              <Building2 className="w-8 h-8 text-primary mb-2" />
              <h3 className="font-semibold text-foreground">Gerenciar Empresas</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Cadastrar e editar empresas
              </p>
            </a>

            <a
              href="/usuarios"
              className="p-4 border border-border rounded-lg hover:bg-accent transition-colors"
            >
              <Users className="w-8 h-8 text-primary mb-2" />
              <h3 className="font-semibold text-foreground">Gerenciar Usuários</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Cadastrar e editar usuários
              </p>
            </a>

            <a
              href="/relatorio-nfe"
              className="p-4 border border-border rounded-lg hover:bg-accent transition-colors"
            >
              <FileText className="w-8 h-8 text-primary mb-2" />
              <h3 className="font-semibold text-foreground">Relatório NF-e</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Visualizar notas fiscais emitidas
              </p>
            </a>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
