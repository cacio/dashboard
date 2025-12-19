import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Users as UsersIcon, Plus, Edit, Loader2, Search, Power, Settings } from 'lucide-react';

interface Usuario {
  id: string;
  nome: string;
  email: string;
  login?: string;
  codrepre?: string;
  user_ativo: 'S' | 'N';
  empresas?: Array<{
    empresa: {
      id: string;
      xnome: string;
      cnpj: string;
    };
  }>;
  configuracao?: {
    serie?: string;
    cfop?: string;
    numeroviaempressao?: number;
    codproxnfe?: string;
    percpesoproduto?: number;
    percprecoproduto?: number;
  };
}

interface Empresa {
  id: string;
  cnpj: string;
  xnome: string;
}

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingUsuario, setEditingUsuario] = useState<Usuario | null>(null);
  const [selectedEmpresaCnpj, setSelectedEmpresaCnpj] = useState('');
  const [selectedEmpresaId, setSelectedEmpresaId] = useState('');

  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    login: '',
    passwd: '',
    codrepre: '',
    // Campos de configuração
    serie: '',
    cfop: '',
    numeroviaempressao: '',
    codproxnfe: '',
    percpesoproduto: '',
    percprecoproduto: '',
  });

  useEffect(() => {
    loadData();
  }, []);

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
        if (empresasRes.data.length > 0) {
          setSelectedEmpresaCnpj(empresasRes.data[0].cnpj);
          setSelectedEmpresaId(empresasRes.data[0].id);
        }
      }
    } catch (error) {
      toast.error('Erro ao carregar dados');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedEmpresaCnpj) {
      toast.error('Selecione uma empresa');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        idemp: selectedEmpresaId,
        numeroviaempressao: formData.numeroviaempressao ? parseInt(formData.numeroviaempressao) : undefined,
        percpesoproduto: formData.percpesoproduto ? parseFloat(formData.percpesoproduto) : undefined,
        percprecoproduto: formData.percprecoproduto ? parseFloat(formData.percprecoproduto) : undefined,
      };

      if (editingUsuario) {
        await api.updateUsuario(editingUsuario.id, selectedEmpresaCnpj, payload);
        toast.success('Usuário atualizado com sucesso!');
      } else {
        await api.createUsuario(selectedEmpresaCnpj, payload);
        toast.success('Usuário cadastrado com sucesso!');
      }
      
      setIsDialogOpen(false);
      resetForm();
      loadData();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar usuário');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (usuario: Usuario) => {
    setEditingUsuario(usuario);
    setFormData({
      nome: usuario.nome || '',
      email: usuario.email || '',
      login: usuario.login || '',
      passwd: '',
      codrepre: usuario.codrepre || '',
      serie: usuario.configuracao?.serie || '',
      cfop: usuario.configuracao?.cfop || '',
      numeroviaempressao: usuario.configuracao?.numeroviaempressao?.toString() || '',
      codproxnfe: usuario.configuracao?.codproxnfe || '',
      percpesoproduto: usuario.configuracao?.percpesoproduto?.toString() || '',
      percprecoproduto: usuario.configuracao?.percprecoproduto?.toString() || '',
    });
    
    if (usuario.empresas && usuario.empresas.length > 0) {
      setSelectedEmpresaCnpj(usuario.empresas[0].empresa.cnpj);
      setSelectedEmpresaId(usuario.empresas[0].empresa.id);
    }
    
    setIsDialogOpen(true);
  };

  const handleToggleStatus = async (usuario: Usuario) => {
    try {
      await api.toggleUsuarioStatus(usuario.id);
      toast.success(`Usuário ${usuario.user_ativo === 'S' ? 'desativado' : 'ativado'} com sucesso!`);
      loadData();
    } catch (error) {
      toast.error('Erro ao alterar status do usuário');
    }
  };

  const resetForm = () => {
    setEditingUsuario(null);
    setFormData({
      nome: '',
      email: '',
      login: '',
      passwd: '',
      codrepre: '',
      serie: '',
      cfop: '',
      numeroviaempressao: '',
      codproxnfe: '',
      percpesoproduto: '',
      percprecoproduto: '',
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEmpresaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cnpj = e.target.value;
    const empresa = empresas.find(emp => emp.cnpj === cnpj);
    setSelectedEmpresaCnpj(cnpj);
    if (empresa) {
      setSelectedEmpresaId(empresa.id);
    }
  };

  const filteredUsuarios = usuarios.filter(usuario =>
    usuario.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    usuario.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Usuários</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os usuários vendedores do sistema
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Novo Usuário
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingUsuario ? 'Editar Usuário' : 'Novo Usuário'}
              </DialogTitle>
              <DialogDescription>
                Preencha os dados do usuário e suas configurações
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Dados Básicos */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <UsersIcon className="w-5 h-5" />
                  Dados Básicos
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="empresa">Empresa *</Label>
                    <select
                      id="empresa"
                      value={selectedEmpresaCnpj}
                      onChange={handleEmpresaChange}
                      className="w-full px-3 py-2 border border-input rounded-md bg-background"
                      required
                    >
                      <option value="">Selecione uma empresa</option>
                      {empresas.map((empresa) => (
                        <option key={empresa.id} value={empresa.cnpj}>
                          {empresa.xnome} - {empresa.cnpj}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="nome">Nome *</Label>
                    <Input
                      id="nome"
                      name="nome"
                      value={formData.nome}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login">Login</Label>
                    <Input
                      id="login"
                      name="login"
                      value={formData.login}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="passwd">
                      Senha {editingUsuario ? '(deixe em branco para não alterar)' : '*'}
                    </Label>
                    <Input
                      id="passwd"
                      name="passwd"
                      type="password"
                      value={formData.passwd}
                      onChange={handleChange}
                      required={!editingUsuario}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="codrepre">Código Representante</Label>
                    <Input
                      id="codrepre"
                      name="codrepre"
                      value={formData.codrepre}
                      onChange={handleChange}
                      maxLength={10}
                    />
                  </div>
                </div>
              </div>

              {/* Configurações de NF-e */}
              <div className="space-y-4 pt-4 border-t">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Configurações de NF-e
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="serie">Série</Label>
                    <Input
                      id="serie"
                      name="serie"
                      value={formData.serie}
                      onChange={handleChange}
                      maxLength={10}
                      placeholder="Ex: 1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cfop">CFOP</Label>
                    <Input
                      id="cfop"
                      name="cfop"
                      value={formData.cfop}
                      onChange={handleChange}
                      maxLength={10}
                      placeholder="Ex: 5102"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="numeroviaempressao">Número de Vias de Impressão</Label>
                    <Input
                      id="numeroviaempressao"
                      name="numeroviaempressao"
                      type="number"
                      value={formData.numeroviaempressao}
                      onChange={handleChange}
                      min="1"
                      placeholder="Ex: 2"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="codproxnfe">Código Próxima NF-e</Label>
                    <Input
                      id="codproxnfe"
                      name="codproxnfe"
                      value={formData.codproxnfe}
                      onChange={handleChange}
                      maxLength={10}
                      placeholder="Ex: 1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="percpesoproduto">Percentual Peso Produto (%)</Label>
                    <Input
                      id="percpesoproduto"
                      name="percpesoproduto"
                      type="number"
                      step="0.01"
                      value={formData.percpesoproduto}
                      onChange={handleChange}
                      placeholder="Ex: 10.5"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="percprecoproduto">Percentual Preço Produto (%)</Label>
                    <Input
                      id="percprecoproduto"
                      name="percprecoproduto"
                      type="number"
                      step="0.01"
                      value={formData.percprecoproduto}
                      onChange={handleChange}
                      placeholder="Ex: 15.75"
                    />
                  </div>
                </div>
              </div>

              {/* Botões */}
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    'Salvar'
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou e-mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
        </CardHeader>
      </Card>

      {/* Lista de Usuários */}
      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredUsuarios.map((usuario) => (
            <Card key={usuario.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold">{usuario.nome}</h3>
                      <Badge variant={usuario.user_ativo === 'S' ? 'default' : 'secondary'}>
                        {usuario.user_ativo === 'S' ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">
                      📧 {usuario.email}
                    </p>
                    {usuario.login && (
                      <p className="text-sm text-muted-foreground mb-1">
                        👤 Login: {usuario.login}
                      </p>
                    )}
                    {usuario.codrepre && (
                      <p className="text-sm text-muted-foreground mb-1">
                        🔢 Código: {usuario.codrepre}
                      </p>
                    )}
                    {usuario.empresas && usuario.empresas.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-muted-foreground mb-1">
                          Empresas vinculadas:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {usuario.empresas.map((emp) => (
                            <Badge key={emp.empresa.id} variant="outline">
                              {emp.empresa.xnome}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEdit(usuario)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleToggleStatus(usuario)}
                    >
                      <Power className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredUsuarios.length === 0 && (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Nenhum usuário encontrado
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
