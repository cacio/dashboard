# Dashboard Administrativo NF-e - Documentação

## Visão Geral

Dashboard web administrativo desenvolvido para gestão de empresas, usuários vendedores e controle de NF-e emitidas pelo aplicativo. O sistema foi construído com React 19, TypeScript, Tailwind CSS e integração completa com backend NestJS.

## Tecnologias Utilizadas

### Frontend
- **React 19** - Biblioteca JavaScript para construção de interfaces
- **TypeScript** - Tipagem estática para JavaScript
- **Tailwind CSS 4** - Framework CSS utility-first
- **shadcn/ui** - Componentes UI reutilizáveis
- **Wouter** - Roteamento leve para React
- **Sonner** - Sistema de notificações toast

### Backend (Existente)
- **NestJS** - Framework Node.js
- **Prisma ORM** - Gerenciamento de banco de dados
- **MySQL** - Banco de dados relacional
- **JWT** - Autenticação via tokens

## Estrutura do Projeto

```
dashboard-nfe/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # Componentes shadcn/ui
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   ├── contexts/
│   │   │   ├── AuthContext.tsx   # Gerenciamento de autenticação
│   │   │   └── ThemeContext.tsx  # Gerenciamento de tema
│   │   ├── lib/
│   │   │   └── api.ts            # Serviço de comunicação com API
│   │   ├── pages/
│   │   │   ├── Home.tsx          # Dashboard principal
│   │   │   ├── Login.tsx         # Página de login
│   │   │   ├── Empresas.tsx      # Gestão de empresas
│   │   │   ├── Usuarios.tsx      # Gestão de usuários
│   │   │   ├── Vincular.tsx      # Vinculação usuário-empresa
│   │   │   └── RelatorioNfe.tsx  # Relatório de NF-e
│   │   ├── App.tsx               # Rotas e configuração
│   │   ├── main.tsx              # Entry point
│   │   └── index.css             # Estilos globais
│   └── public/                   # Arquivos estáticos
├── backend_endpoints_novos/      # Endpoints para adicionar ao backend
└── todo.md                       # Lista de funcionalidades
```

## Funcionalidades Implementadas

### 1. Sistema de Autenticação
- Login com email, senha e CNPJ da empresa
- Armazenamento seguro de token JWT no localStorage
- Proteção de rotas autenticadas
- Redirecionamento automático para login quando não autenticado
- Logout com limpeza de sessão

### 2. Dashboard Principal
- Visão geral com cards estatísticos
- Ações rápidas para navegação
- Interface responsiva e moderna

### 3. Gestão de Empresas
- Listagem de todas as empresas cadastradas
- Busca por razão social, nome fantasia ou CNPJ
- Cadastro de nova empresa com validação de CNPJ único
- Edição de dados da empresa
- Campos: CNPJ, Razão Social, Nome Fantasia, Endereço completo, Telefone, IE

### 4. Gestão de Usuários
- Listagem de todos os usuários
- Busca por nome ou email
- Cadastro de novo usuário vinculado a uma empresa
- Edição de dados do usuário
- Ativar/Desativar usuário
- Visualização de empresas vinculadas ao usuário
- Campos: Nome, Email, Login, Senha, Código Representante

### 5. Vinculação Usuário-Empresa
- Interface intuitiva com duas colunas
- Seleção de usuário
- Lista de empresas com checkboxes
- Feedback visual de empresas já vinculadas
- Salvamento de múltiplas vinculações simultaneamente

### 6. Relatório de NF-e
- Filtros avançados:
  - Empresa
  - Usuário/Vendedor
  - Data Inicial e Final
  - Situação (Autorizada, Cancelada, Rejeitada, Denegada)
- Tabela de resultados com informações completas
- Paginação de resultados
- Exportação para Excel (CSV)
- Exportação para PDF
- Badges coloridos para situação da NF-e
- Formatação de valores monetários e datas

## Configuração e Instalação

### Pré-requisitos
- Node.js 18+ instalado
- Backend NestJS rodando
- Banco de dados MySQL configurado

### Instalação do Dashboard

1. **Clone ou baixe o projeto**

2. **Instale as dependências**
```bash
cd dashboard-nfe
pnpm install
```

3. **Configure a URL da API**

O dashboard precisa se conectar ao backend NestJS. Por padrão, está configurado para `http://localhost:3000`.

Para alterar, edite o arquivo `client/src/lib/api.ts`:
```typescript
const API_BASE_URL = 'http://localhost:3000'; // Altere aqui
```

Ou configure a variável de ambiente `VITE_API_URL` no painel de Secrets do projeto.

4. **Inicie o servidor de desenvolvimento**
```bash
pnpm dev
```

O dashboard estará disponível em `http://localhost:3000` (ou na porta configurada).

### Instalação dos Endpoints no Backend

O dashboard requer novos endpoints no backend. Siga as instruções no arquivo `backend_endpoints_novos/README.md` para adicionar:

**Endpoints necessários:**

#### Empresas
- `GET /empresa` - Listar todas
- `GET /empresa/:id` - Buscar por ID
- `PUT /empresa/:id` - Atualizar
- `PATCH /empresa/:id/status` - Ativar/Desativar

#### Usuários
- `GET /usuario` - Listar todos
- `GET /usuario/:id` - Buscar por ID
- `PATCH /usuario/:id/status` - Ativar/Desativar
- `GET /usuario/:id/empresas` - Listar empresas do usuário
- `POST /usuario/:id/empresas` - Vincular empresas
- `DELETE /usuario/:usuarioId/empresas/:empresaId` - Desvincular

#### Relatórios
- `GET /nfe/relatorio` - Listar com filtros
- `GET /nfe/relatorio/export` - Exportar (PDF/Excel)

## Uso do Sistema

### Login

1. Acesse a página de login
2. Preencha:
   - **E-mail**: Email cadastrado no sistema
   - **Senha**: Senha do usuário
   - **CNPJ da Empresa**: CNPJ da empresa (apenas números)
3. Clique em "Entrar"

O sistema validará as credenciais e redirecionará para o dashboard principal.

### Navegação

Use o menu lateral (desktop) ou o menu hambúrguer (mobile) para navegar entre:
- Dashboard
- Empresas
- Usuários
- Vincular Usuário-Empresa
- Relatório NF-e

### Cadastro de Empresa

1. Acesse "Empresas" no menu
2. Clique em "Nova Empresa"
3. Preencha os dados obrigatórios:
   - CNPJ (apenas números)
   - Razão Social
4. Preencha dados opcionais (endereço, telefone, etc.)
5. Clique em "Salvar"

### Cadastro de Usuário

1. Acesse "Usuários" no menu
2. Clique em "Novo Usuário"
3. Selecione a empresa inicial
4. Preencha os dados:
   - Nome
   - E-mail
   - Senha
   - Login (opcional)
   - Código Representante (opcional)
5. Clique em "Salvar"

### Vinculação de Usuário a Empresas

1. Acesse "Vincular Usuário-Empresa" no menu
2. Selecione o usuário na coluna esquerda
3. Marque as empresas que o usuário terá acesso
4. Clique em "Salvar Vinculações"

**Importante:** O sistema remove todas as vinculações anteriores e cria as novas.

### Consulta de Relatório de NF-e

1. Acesse "Relatório NF-e" no menu
2. Configure os filtros desejados:
   - Empresa (opcional)
   - Usuário (opcional)
   - Data Inicial (opcional)
   - Data Final (opcional)
   - Situação (opcional)
3. Clique em "Buscar"
4. Visualize os resultados na tabela
5. Use os botões de paginação para navegar
6. Para exportar, clique em "Excel" ou "PDF"

## Segurança

### Autenticação JWT
- Todas as requisições (exceto login) requerem token JWT
- Token é enviado no header `Authorization: Bearer {token}`
- Token expirado redireciona automaticamente para login

### Proteção de Rotas
- Todas as páginas (exceto login) são protegidas
- Usuário não autenticado é redirecionado para login
- Verificação de autenticação em tempo real

### Validação de Dados
- Validação de CNPJ único no cadastro de empresas
- Validação de email único no cadastro de usuários
- Validação de campos obrigatórios em todos os formulários

## Responsividade

O dashboard é totalmente responsivo e funciona em:
- **Desktop** (1024px+): Layout com sidebar lateral fixa
- **Tablet** (768px-1023px): Layout adaptado com sidebar retrátil
- **Mobile** (< 768px): Menu hambúrguer e layout otimizado

## Tratamento de Erros

### Mensagens de Erro
- Erros de API são exibidos via toast (notificação)
- Erros de validação são exibidos nos formulários
- Erros de autenticação redirecionam para login

### Loading States
- Indicadores de carregamento em todas as requisições
- Skeleton screens para melhor UX
- Botões desabilitados durante submissão

## Personalização

### Cores e Tema
As cores do dashboard podem ser personalizadas editando as variáveis CSS em `client/src/index.css`:

```css
:root {
  --primary: var(--color-blue-700);
  --background: oklch(1 0 0);
  --foreground: oklch(0.235 0.015 65);
  /* ... outras variáveis */
}
```

### Logo
Para alterar o logo, edite a constante `APP_LOGO` em `client/src/const.ts`.

## Troubleshooting

### Erro de CORS
Se encontrar erro de CORS, verifique se o backend está com CORS habilitado:
```typescript
app.enableCors({
  origin: '*', // ou especifique o domínio do frontend
});
```

### Token Expirado
Se o token expirar frequentemente, ajuste o tempo de expiração no backend.

### Endpoints não encontrados
Certifique-se de que todos os endpoints necessários foram adicionados ao backend conforme documentação em `backend_endpoints_novos/README.md`.

### Dados não carregam
1. Verifique se o backend está rodando
2. Verifique a URL da API em `client/src/lib/api.ts`
3. Verifique o console do navegador para erros
4. Verifique se o token JWT está válido

## Próximos Passos Sugeridos

1. **Adicionar Dashboard com Estatísticas Reais**
   - Integrar contadores de empresas, usuários e NF-e
   - Adicionar gráficos de NF-e por período
   - Mostrar últimas NF-e emitidas

2. **Implementar Permissões de Usuário**
   - Criar diferentes níveis de acesso (admin, vendedor, etc.)
   - Restringir funcionalidades por perfil
   - Adicionar campo de perfil no cadastro de usuário

3. **Melhorar Exportação de Relatórios**
   - Implementar geração de PDF no backend
   - Adicionar mais formatos de exportação
   - Permitir personalização de colunas no relatório

4. **Adicionar Auditoria**
   - Log de ações dos usuários
   - Histórico de alterações em empresas e usuários
   - Rastreamento de quem emitiu cada NF-e

5. **Implementar Busca Avançada**
   - Busca global no sistema
   - Filtros salvos para relatórios
   - Favoritos e atalhos personalizados

## Suporte

Para dúvidas ou problemas:
1. Verifique a documentação dos endpoints no backend
2. Consulte os logs do navegador (F12 > Console)
3. Verifique os logs do backend NestJS
4. Revise o arquivo `todo.md` para funcionalidades pendentes

## Licença

Este projeto foi desenvolvido como solução personalizada para gestão de NF-e.
