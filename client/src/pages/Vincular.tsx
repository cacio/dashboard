import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Link as LinkIcon, Loader2, Save } from 'lucide-react';

interface Usuario {
  id: string;
  nome: string;
  email: string;
}

interface Empresa {
  id: string;
  xnome: string;
  xfant?: string;
  cnpj: string;
}

export default function Vincular() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [selectedUsuarioId, setSelectedUsuarioId] = useState('');
  const [selectedEmpresaIds, setSelectedEmpresaIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingEmpresas, setIsLoadingEmpresas] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedUsuarioId) {
      loadUsuarioEmpresas();
    } else {
      setSelectedEmpresaIds([]);
    }
  }, [selectedUsuarioId]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [usuariosRes, empresasRes] = await Promise.all([
        api.getUsuarios(),
        api.getEmpresas(),
      ]);

      if (usuariosRes.success && usuariosRes.data) {
        setUsuarios(usuariosRes.data);
      }
      if (empresasRes.success && empresasRes.data) {
        setEmpresas(empresasRes.data);
      }
    } catch (error) {
      toast.error('Erro ao carregar dados');
    } finally {
      setIsLoading(false);
    }
  };

  const loadUsuarioEmpresas = async () => {
    try {
      setIsLoadingEmpresas(true);
      const response = await api.getUsuarioEmpresas(selectedUsuarioId);
      
      if (response.success && response.data) {
        const empresaIds = response.data.map((e: Empresa) => e.id);
        setSelectedEmpresaIds(empresaIds);
      }
    } catch (error) {
      toast.error('Erro ao carregar empresas do usuário');
    } finally {
      setIsLoadingEmpresas(false);
    }
  };

  const handleToggleEmpresa = (empresaId: string) => {
    setSelectedEmpresaIds((prev) =>
      prev.includes(empresaId)
        ? prev.filter((id) => id !== empresaId)
        : [...prev, empresaId]
    );
  };

  const handleSubmit = async () => {
    if (!selectedUsuarioId) {
      toast.error('Selecione um usuário');
      return;
    }

    if (selectedEmpresaIds.length === 0) {
      toast.error('Selecione pelo menos uma empresa');
      return;
    }

    setIsSubmitting(true);

    try {
      await api.vincularEmpresas(selectedUsuarioId, selectedEmpresaIds);
      toast.success('Empresas vinculadas com sucesso!');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao vincular empresas');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Vincular Usuário-Empresa</h1>
        <p className="text-muted-foreground mt-1">
          Gerencie as empresas que cada usuário tem acesso
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Seleção de Usuário */}
        <Card>
          <CardHeader>
            <CardTitle>Selecione o Usuário</CardTitle>
            <CardDescription>
              Escolha o usuário que deseja vincular às empresas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {usuarios.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhum usuário cadastrado
                </p>
              ) : (
                usuarios.map((usuario) => (
                  <div
                    key={usuario.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedUsuarioId === usuario.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-accent'
                    }`}
                    onClick={() => setSelectedUsuarioId(usuario.id)}
                  >
                    <h3 className="font-semibold text-foreground">{usuario.nome}</h3>
                    <p className="text-sm text-muted-foreground">{usuario.email}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Seleção de Empresas */}
        <Card>
          <CardHeader>
            <CardTitle>Empresas Disponíveis</CardTitle>
            <CardDescription>
              {selectedUsuarioId
                ? 'Marque as empresas que o usuário terá acesso'
                : 'Selecione um usuário primeiro'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!selectedUsuarioId ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                <LinkIcon className="w-12 h-12 opacity-50" />
              </div>
            ) : isLoadingEmpresas ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : empresas.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                Nenhuma empresa cadastrada
              </p>
            ) : (
              <div className="space-y-3">
                {empresas.map((empresa) => (
                  <div
                    key={empresa.id}
                    className="flex items-start space-x-3 p-3 border border-border rounded-lg hover:bg-accent transition-colors"
                  >
                    <Checkbox
                      id={`empresa-${empresa.id}`}
                      checked={selectedEmpresaIds.includes(empresa.id)}
                      onCheckedChange={() => handleToggleEmpresa(empresa.id)}
                    />
                    <div className="flex-1">
                      <Label
                        htmlFor={`empresa-${empresa.id}`}
                        className="font-medium text-foreground cursor-pointer"
                      >
                        {empresa.xnome}
                      </Label>
                      {empresa.xfant && (
                        <p className="text-sm text-muted-foreground">
                          {empresa.xfant}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        CNPJ: {empresa.cnpj}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Botão de Salvar */}
      {selectedUsuarioId && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">
                  {selectedEmpresaIds.length} empresa(s) selecionada(s)
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Clique em salvar para confirmar as vinculações
                </p>
              </div>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || selectedEmpresaIds.length === 0}
                size="lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Salvar Vinculações
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
