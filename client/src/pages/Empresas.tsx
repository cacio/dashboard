import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Building2, Plus, Edit, Loader2, Search } from 'lucide-react';

interface Empresa {
  id: string;
  cnpj: string;
  xnome: string;
  xfant: string;
  xlgr?: string;
  nro?: string;
  xbairro?: string;
  xmun?: string;
  uf?: string;
  cep?: string;
  fone?: string;
  ie?: string;
}

export default function Empresas() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingEmpresa, setEditingEmpresa] = useState<Empresa | null>(null);

  const [formData, setFormData] = useState({
    cnpj: '',
    xnome: '',
    xfant: '',
    xlgr: '',
    nro: '',
    xbairro: '',
    xmun: '',
    uf: '',
    cep: '',
    fone: '',
    ie: '',
  });

  useEffect(() => {
    loadEmpresas();
  }, []);

  const loadEmpresas = async () => {
    try {
      setIsLoading(true);
      const response = await api.getEmpresas();
      if (response.success && response.data) {
        setEmpresas(response.data);
      }
    } catch (error) {
      toast.error('Erro ao carregar empresas');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingEmpresa) {
        await api.updateEmpresa(editingEmpresa.id, formData);
        toast.success('Empresa atualizada com sucesso!');
      } else {
        await api.createEmpresa(formData);
        toast.success('Empresa cadastrada com sucesso!');
      }
      
      setIsDialogOpen(false);
      resetForm();
      loadEmpresas();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar empresa');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (empresa: Empresa) => {
    setEditingEmpresa(empresa);
    setFormData({
      cnpj: empresa.cnpj || '',
      xnome: empresa.xnome || '',
      xfant: empresa.xfant || '',
      xlgr: empresa.xlgr || '',
      nro: empresa.nro || '',
      xbairro: empresa.xbairro || '',
      xmun: empresa.xmun || '',
      uf: empresa.uf || '',
      cep: empresa.cep || '',
      fone: empresa.fone || '',
      ie: empresa.ie || '',
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingEmpresa(null);
    setFormData({
      cnpj: '',
      xnome: '',
      xfant: '',
      xlgr: '',
      nro: '',
      xbairro: '',
      xmun: '',
      uf: '',
      cep: '',
      fone: '',
      ie: '',
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const filteredEmpresas = empresas.filter(empresa =>
    empresa.xnome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    empresa.xfant?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    empresa.cnpj?.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Empresas</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie as empresas cadastradas no sistema
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nova Empresa
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingEmpresa ? 'Editar Empresa' : 'Nova Empresa'}
              </DialogTitle>
              <DialogDescription>
                Preencha os dados da empresa
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cnpj">CNPJ *</Label>
                  <Input
                    id="cnpj"
                    name="cnpj"
                    value={formData.cnpj}
                    onChange={handleChange}
                    required
                    maxLength={14}
                    placeholder="00000000000000"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ie">Inscrição Estadual</Label>
                  <Input
                    id="ie"
                    name="ie"
                    value={formData.ie}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="xnome">Razão Social *</Label>
                  <Input
                    id="xnome"
                    name="xnome"
                    value={formData.xnome}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="xfant">Nome Fantasia</Label>
                  <Input
                    id="xfant"
                    name="xfant"
                    value={formData.xfant}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="xlgr">Logradouro</Label>
                  <Input
                    id="xlgr"
                    name="xlgr"
                    value={formData.xlgr}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nro">Número</Label>
                  <Input
                    id="nro"
                    name="nro"
                    value={formData.nro}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="xbairro">Bairro</Label>
                  <Input
                    id="xbairro"
                    name="xbairro"
                    value={formData.xbairro}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="xmun">Município</Label>
                  <Input
                    id="xmun"
                    name="xmun"
                    value={formData.xmun}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="uf">UF</Label>
                  <Input
                    id="uf"
                    name="uf"
                    value={formData.uf}
                    onChange={handleChange}
                    maxLength={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cep">CEP</Label>
                  <Input
                    id="cep"
                    name="cep"
                    value={formData.cep}
                    onChange={handleChange}
                    maxLength={8}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fone">Telefone</Label>
                  <Input
                    id="fone"
                    name="fone"
                    value={formData.fone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false);
                    resetForm();
                  }}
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

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Lista de Empresas</CardTitle>
              <CardDescription>
                {empresas.length} empresa(s) cadastrada(s)
              </CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar empresa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredEmpresas.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Building2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Nenhuma empresa encontrada</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredEmpresas.map((empresa) => (
                <div
                  key={empresa.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">
                      {empresa.xnome}
                    </h3>
                    {empresa.xfant && (
                      <p className="text-sm text-muted-foreground">
                        {empresa.xfant}
                      </p>
                    )}
                    <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                      <span>CNPJ: {empresa.cnpj}</span>
                      {empresa.xmun && empresa.uf && (
                        <span>{empresa.xmun}/{empresa.uf}</span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(empresa)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Editar
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
