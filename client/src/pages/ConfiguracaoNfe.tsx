import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  FileText, 
  Loader2, 
  Upload, 
  Shield, 
  Mail, 
  AlertTriangle,
  CheckCircle,
  Settings
} from 'lucide-react';

interface Empresa {
  id: string;
  xnome: string;
  cnpj: string;
}

interface ConfiguracaoNfe {
  id: string;
  empresaId: string;
  tpAmb: number;
  versao: string;
  mailFrom: string;
  mailSmtp: string;
  mailUser: string;
  mailProtocol: string;
  mailPort: number;
  certificadoValidade?: {
    dataValidade: string;
    diasRestantes: number;
    vencido: boolean;
    proximoVencimento: boolean;
  };
}

export default function ConfiguracaoNfe() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [selectedEmpresaId, setSelectedEmpresaId] = useState('');
  const [configuracao, setConfiguracao] = useState<ConfiguracaoNfe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [certificadoFile, setCertificadoFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    tpAmb: '2', // 1 = Produção, 2 = Homologação
    versao: '4.00',
    certPassword: '',
    mailFrom: '',
    mailSmtp: '',
    mailUser: '',
    mailPass: '',
    mailProtocol: 'TLS',
    mailPort: '587',
  });

  useEffect(() => {
    loadEmpresas();
  }, []);

  useEffect(() => {
    if (selectedEmpresaId) {
      loadConfiguracao();
    } else {
      setConfiguracao(null);
      resetForm();
    }
  }, [selectedEmpresaId]);

  const loadEmpresas = async () => {
    try {
      const response = await api.getEmpresas();
      if (response.success && response.data) {
        setEmpresas(response.data);
      }
    } catch (error) {
      toast.error('Erro ao carregar empresas');
    }
  };

  const loadConfiguracao = async () => {
    try {
      setIsLoading(true);
      const response = await api.getConfiguracaoNfe(selectedEmpresaId);
      
      if (response.success && response.data) {
        setConfiguracao(response.data);
        setFormData({
          tpAmb: String(response.data.tpAmb),
          versao: response.data.versao,
          certPassword: '',
          mailFrom: response.data.mailFrom,
          mailSmtp: response.data.mailSmtp,
          mailUser: response.data.mailUser,
          mailPass: '',
          mailProtocol: response.data.mailProtocol,
          mailPort: String(response.data.mailPort),
        });
      } else {
        setConfiguracao(null);
        resetForm();
      }
    } catch (error) {
      toast.error('Erro ao carregar configuração');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedEmpresaId) {
      toast.error('Selecione uma empresa');
      return;
    }

    if (!configuracao && !certificadoFile) {
      toast.error('Selecione o arquivo do certificado digital (.pfx)');
      return;
    }

    setIsSubmitting(true);

    try {
      const data = new FormData();
      data.append('tpAmb', formData.tpAmb);
      data.append('versao', formData.versao);
      data.append('certPassword', formData.certPassword);
      data.append('mailFrom', formData.mailFrom);
      data.append('mailSmtp', formData.mailSmtp);
      data.append('mailUser', formData.mailUser);
      data.append('mailPass', formData.mailPass);
      data.append('mailProtocol', formData.mailProtocol);
      data.append('mailPort', formData.mailPort);

      if (certificadoFile) {
        data.append('certificado', certificadoFile);
      }

      if (configuracao) {
        await api.updateConfiguracaoNfe(configuracao.id, data);
        toast.success('Configuração atualizada com sucesso!');
      } else {
        await api.createConfiguracaoNfe(selectedEmpresaId, data);
        toast.success('Configuração criada com sucesso!');
      }

      loadConfiguracao();
      setCertificadoFile(null);
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar configuração');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      tpAmb: '2',
      versao: '4.00',
      certPassword: '',
      mailFrom: '',
      mailSmtp: '',
      mailUser: '',
      mailPass: '',
      mailProtocol: 'TLS',
      mailPort: '587',
    });
    setCertificadoFile(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.pfx')) {
        toast.error('Selecione um arquivo .pfx válido');
        return;
      }
      setCertificadoFile(file);
    }
  };

  const getValidadeBadge = () => {
    if (!configuracao?.certificadoValidade) return null;

    const { vencido, proximoVencimento, diasRestantes } = configuracao.certificadoValidade;

    if (vencido) {
      return (
        <Badge variant="destructive" className="gap-1">
          <AlertTriangle className="w-3 h-3" />
          Certificado Vencido
        </Badge>
      );
    }

    if (proximoVencimento) {
      return (
        <Badge variant="secondary" className="gap-1">
          <AlertTriangle className="w-3 h-3" />
          Vence em {diasRestantes} dias
        </Badge>
      );
    }

    return (
      <Badge variant="default" className="gap-1">
        <CheckCircle className="w-3 h-3" />
        Válido ({diasRestantes} dias)
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Configuração de NF-e</h1>
        <p className="text-muted-foreground mt-1">
          Gerencie certificados digitais e configurações de email para emissão de NF-e
        </p>
      </div>

      {/* Seleção de Empresa */}
      <Card>
        <CardHeader>
          <CardTitle>Selecione a Empresa</CardTitle>
          <CardDescription>
            Escolha a empresa para configurar a emissão de NF-e
          </CardDescription>
        </CardHeader>
        <CardContent>
          <select
            value={selectedEmpresaId}
            onChange={(e) => setSelectedEmpresaId(e.target.value)}
            className="w-full px-3 py-2 border border-input rounded-md bg-background"
          >
            <option value="">Selecione uma empresa</option>
            {empresas.map((empresa) => (
              <option key={empresa.id} value={empresa.id}>
                {empresa.xnome} - {empresa.cnpj}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      {/* Formulário de Configuração */}
      {selectedEmpresaId && (
        <>
          {isLoading ? (
            <Card>
              <CardContent className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </CardContent>
            </Card>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Status do Certificado */}
              {configuracao && (
                <Card className={
                  configuracao.certificadoValidade?.vencido 
                    ? 'border-destructive' 
                    : configuracao.certificadoValidade?.proximoVencimento 
                    ? 'border-orange-500' 
                    : ''
                }>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        <CardTitle>Status do Certificado Digital</CardTitle>
                      </div>
                      {getValidadeBadge()}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {configuracao.certificadoValidade && (
                      <div className="space-y-2 text-sm">
                        <p>
                          <span className="font-medium">Data de Validade:</span>{' '}
                          {new Date(configuracao.certificadoValidade.dataValidade).toLocaleDateString('pt-BR')}
                        </p>
                        {configuracao.certificadoValidade.vencido && (
                          <p className="text-destructive font-medium">
                            ⚠️ O certificado está vencido. Faça o upload de um novo certificado.
                          </p>
                        )}
                        {configuracao.certificadoValidade.proximoVencimento && (
                          <p className="text-orange-600 font-medium">
                            ⚠️ O certificado vence em breve. Providencie a renovação.
                          </p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Certificado Digital */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    <CardTitle>Certificado Digital</CardTitle>
                  </div>
                  <CardDescription>
                    {configuracao 
                      ? 'Faça upload de um novo certificado para substituir o atual'
                      : 'Faça upload do certificado digital (.pfx) da empresa'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="certificado">
                      Arquivo do Certificado (.pfx) {!configuracao && '*'}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="certificado"
                        type="file"
                        accept=".pfx"
                        onChange={handleFileChange}
                        className="flex-1"
                      />
                      {certificadoFile && (
                        <Badge variant="outline">
                          <Upload className="w-3 h-3 mr-1" />
                          {certificadoFile.name}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="certPassword">
                      Senha do Certificado {(!configuracao || certificadoFile) && '*'}
                    </Label>
                    <Input
                      id="certPassword"
                      name="certPassword"
                      type="password"
                      value={formData.certPassword}
                      onChange={handleChange}
                      required={!configuracao || !!certificadoFile}
                      placeholder={configuracao ? 'Deixe em branco para manter a senha atual' : ''}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Configurações Gerais */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    <CardTitle>Configurações Gerais</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="tpAmb">Ambiente *</Label>
                      <select
                        id="tpAmb"
                        name="tpAmb"
                        value={formData.tpAmb}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-input rounded-md bg-background"
                        required
                      >
                        <option value="1">Produção</option>
                        <option value="2">Homologação</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="versao">Versão *</Label>
                      <Input
                        id="versao"
                        name="versao"
                        value={formData.versao}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Configurações de Email */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5" />
                    <CardTitle>Configurações de Email</CardTitle>
                  </div>
                  <CardDescription>
                    Configure o servidor de email para envio automático de NF-e
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="mailFrom">Email Remetente *</Label>
                      <Input
                        id="mailFrom"
                        name="mailFrom"
                        type="email"
                        value={formData.mailFrom}
                        onChange={handleChange}
                        required
                        placeholder="nfe@empresa.com.br"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mailSmtp">Servidor SMTP *</Label>
                      <Input
                        id="mailSmtp"
                        name="mailSmtp"
                        value={formData.mailSmtp}
                        onChange={handleChange}
                        required
                        placeholder="smtp.gmail.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mailUser">Usuário SMTP *</Label>
                      <Input
                        id="mailUser"
                        name="mailUser"
                        value={formData.mailUser}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mailPass">
                        Senha SMTP {!configuracao && '*'}
                      </Label>
                      <Input
                        id="mailPass"
                        name="mailPass"
                        type="password"
                        value={formData.mailPass}
                        onChange={handleChange}
                        required={!configuracao}
                        placeholder={configuracao ? 'Deixe em branco para manter a senha atual' : ''}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mailProtocol">Protocolo *</Label>
                      <select
                        id="mailProtocol"
                        name="mailProtocol"
                        value={formData.mailProtocol}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-input rounded-md bg-background"
                        required
                      >
                        <option value="SSL">SSL</option>
                        <option value="TLS">TLS</option>
                        <option value="NONE">Nenhum</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mailPort">Porta *</Label>
                      <Input
                        id="mailPort"
                        name="mailPort"
                        type="number"
                        value={formData.mailPort}
                        onChange={handleChange}
                        required
                        placeholder="587"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Botões */}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedEmpresaId('');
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
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      {configuracao ? 'Atualizar Configuração' : 'Salvar Configuração'}
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </>
      )}

      {/* Informações */}
      {!selectedEmpresaId && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">
                  Configuração de NF-e
                </h3>
                <p className="text-sm text-muted-foreground">
                  Para emitir notas fiscais eletrônicas, é necessário configurar o certificado
                  digital (A1) e as informações de email para cada empresa. Selecione uma empresa
                  acima para começar.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
