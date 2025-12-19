// Configuração da API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://backend-mrqh.onrender.com';

interface ApiResponse<T = any> {
  success?: boolean;
  data?: T;
  message?: string;
  mensage?: string; // typo no backend
  msg?: string;
  token?: string;
  usuario?: any;
}

// Classe para gerenciar requisições à API
class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getAuthHeader(): HeadersInit {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...this.getAuthHeader(),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token inválido ou expirado
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
          throw new Error('Sessão expirada. Faça login novamente.');
        }
        throw new Error(`Erro HTTP: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro na requisição:', error);
      throw error;
    }
  }

  // Autenticação
  async login(username: string, password: string, cnpj: string) {
    return this.request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password, cnpj }),
    });
  }

  async getProfile() {
    return this.request<any>('/auth/profile');
  }

  // Empresas
  async getEmpresas() {
    return this.request<any[]>('/empresa');
  }

  async getEmpresa(id: string) {
    return this.request<any>(`/empresa/${id}`);
  }

  async createEmpresa(data: any) {
    return this.request<any>('/empresa', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateEmpresa(id: string, data: any) {
    return this.request<any>(`/empresa/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async toggleEmpresaStatus(id: string) {
    return this.request<any>(`/empresa/${id}/status`, {
      method: 'PATCH',
    });
  }

  // Usuários
  async getUsuarios() {
    return this.request<any[]>('/usuario');
  }

  async getUsuario(id: string) {
    return this.request<any>(`/usuario/${id}`);
  }

  async createUsuario(cnpj: string, data: any) {
    return this.request<any>(`/usuario/${cnpj}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUsuario(id: string, cnpj: string, data: any) {
    return this.request<any>(`/usuario/updateUser/${cnpj}/${id}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async toggleUsuarioStatus(id: string) {
    return this.request<any>(`/usuario/${id}/status`, {
      method: 'PATCH',
    });
  }

  // Vinculação Usuário-Empresa
  async getUsuarioEmpresas(id: string) {
    return this.request<any[]>(`/usuario/${id}/empresas`);
  }

  async vincularEmpresas(usuarioId: string, empresaIds: string[]) {
    return this.request<any>(`/usuario/${usuarioId}/empresas`, {
      method: 'POST',
      body: JSON.stringify({ empresaIds }),
    });
  }

  async desvincularEmpresa(usuarioId: string, empresaId: string) {
    return this.request<any>(`/usuario/${usuarioId}/empresas/${empresaId}`, {
      method: 'DELETE',
    });
  }

  // Relatórios de NF-e
  async getRelatorioNfe(filters: {
    empresaId?: string;
    usuarioId?: string;
    dataInicial?: string;
    dataFinal?: string;
    situacao?: string;
    page?: number;
    limit?: number;
  }) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, String(value));
      }
    });

    return this.request<any>(`/nfe/relatorio?${params.toString()}`);
  }

  async exportRelatorioNfe(
    format: 'excel' | 'pdf',
    filters: {
      empresaId?: string;
      usuarioId?: string;
      dataInicial?: string;
      dataFinal?: string;
      situacao?: string;
    }
  ) {
    const params = new URLSearchParams({ format });
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, String(value));
      }
    });

    const url = `${this.baseUrl}/nfe/relatorio/export?${params.toString()}`;
    const headers = this.getAuthHeader();

    // Abre em nova aba para download
    window.open(url, '_blank');
  }

  // Configuração NF-e
  async getConfiguracaoNfe(empresaId: string) {
    return this.request<any>(`/configuracao-nfe/empresa/${empresaId}`);
  }

  async createConfiguracaoNfe(empresaId: string, formData: FormData) {
    const url = `${this.baseUrl}/configuracao-nfe/empresa/${empresaId}`;
    const headers = this.getAuthHeader();

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
          throw new Error('Sessão expirada. Faça login novamente.');
        }
        const error = await response.json();
        throw new Error(error.message || `Erro HTTP: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro na requisição:', error);
      throw error;
    }
  }

  async updateConfiguracaoNfe(id: string, formData: FormData) {
    const url = `${this.baseUrl}/configuracao-nfe/${id}`;
    const headers = this.getAuthHeader();

    try {
      const response = await fetch(url, {
        method: 'PUT',
        headers,
        body: formData,
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
          throw new Error('Sessão expirada. Faça login novamente.');
        }
        const error = await response.json();
        throw new Error(error.message || `Erro HTTP: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro na requisição:', error);
      throw error;
    }
  }

  async getValidadeCertificado(id: string) {
    return this.request<any>(`/configuracao-nfe/${id}/validade-certificado`);
  }

  // Dashboard
  async getEstatisticas() {
    return this.request<any>('/dashboard/estatisticas');
  }
}

export const api = new ApiService(API_BASE_URL);
