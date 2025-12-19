# Novos Endpoints para o Dashboard Administrativo

Este diretório contém os arquivos atualizados e novos para adicionar funcionalidades de listagem, atualização e relatórios ao backend NestJS.

## 📚 Guias de Instalação Disponíveis

- **README.md** (este arquivo) - Guia geral de todos os módulos
- **README_DASHBOARD.md** - ⚠️ **IMPORTANTE!** Instalação do módulo de Estatísticas (necessário para o dashboard funcionar)
- **README_CONFIGURACAO_NFE.md** - Instalação do módulo de Configuração NF-e

## Arquivos Incluídos

### Módulo de Empresas
- `empresa.controller.ts` - Controller atualizado com endpoints GET, PUT, PATCH
- `empresa.service.ts` - Service atualizado com métodos de listagem e atualização
- `empresa.dto.ts` - DTOs para criação e atualização

### Módulo de Usuários
- `usuario.controller.ts` - Controller atualizado com endpoints de listagem e vinculação
- `usuario.service.ts` - Service atualizado com métodos de gestão e vinculação
- `usuario.dto.ts` - DTOs atualizados incluindo VincularEmpresasDTO

### Módulo de Relatório de NF-e (NOVO)
- `relatorio-nfe.controller.ts` - Controller para relatórios
- `relatorio-nfe.service.ts` - Service com lógica de filtros e exportação
- `relatorio-nfe.module.ts` - Módulo do relatório

## Instalação

### 1. Substituir Arquivos Existentes

Copie os arquivos para os respectivos diretórios:

```bash
# Empresas
cp empresa.controller.ts /caminho/do/seu/backend/src/modules/empresa/
cp empresa.service.ts /caminho/do/seu/backend/src/modules/empresa/
cp empresa.dto.ts /caminho/do/seu/backend/src/modules/empresa/DTO/

# Usuários
cp usuario.controller.ts /caminho/do/seu/backend/src/modules/usuario/
cp usuario.service.ts /caminho/do/seu/backend/src/modules/usuario/
cp usuario.dto.ts /caminho/do/seu/backend/src/modules/usuario/
```

### 2. Criar Novo Módulo de Relatório

Crie um novo diretório para o módulo de relatório:

```bash
mkdir -p /caminho/do/seu/backend/src/modules/relatorio-nfe
cp relatorio-nfe.* /caminho/do/seu/backend/src/modules/relatorio-nfe/
```

### 3. Registrar o Módulo no AppModule

Edite o arquivo `src/app.module.ts` e adicione o novo módulo:

```typescript
import { RelatorioNfeModule } from './modules/relatorio-nfe/relatorio-nfe.module';

@Module({
  imports: [
    // ... outros módulos
    RelatorioNfeModule,
  ],
  // ...
})
export class AppModule {}
```

### 4. Remover Proteção de Autenticação do Login (Opcional)

Os controllers agora usam `@UseGuards(AuthGuard)`, mas o endpoint de login não deve ter essa proteção. Certifique-se de que o `auth.controller.ts` não tenha o guard no método de login.

## Novos Endpoints Disponíveis

### Empresas

```
GET    /empresa              - Listar todas as empresas
GET    /empresa/:id          - Buscar empresa por ID
PUT    /empresa/:id          - Atualizar empresa
PATCH  /empresa/:id/status   - Ativar/Desativar empresa
```

### Usuários

```
GET    /usuario                                  - Listar todos os usuários
GET    /usuario/:id                              - Buscar usuário por ID
PATCH  /usuario/:id/status                       - Ativar/Desativar usuário
GET    /usuario/:id/empresas                     - Listar empresas do usuário
POST   /usuario/:id/empresas                     - Vincular empresas ao usuário
DELETE /usuario/:usuarioId/empresas/:empresaId  - Desvincular empresa
```

Body para vincular empresas:
```json
{
  "empresaIds": ["uuid1", "uuid2", "uuid3"]
}
```

### Relatórios de NF-e

```
GET /nfe/relatorio
```

Query Parameters:
- `empresaId` (opcional) - UUID da empresa
- `usuarioId` (opcional) - UUID do usuário
- `dataInicial` (opcional) - Data no formato YYYY-MM-DD
- `dataFinal` (opcional) - Data no formato YYYY-MM-DD
- `situacao` (opcional) - autorizada, cancelada, rejeitada, denegada
- `page` (opcional) - Número da página (padrão: 1)
- `limit` (opcional) - Itens por página (padrão: 50)

Exemplo:
```
GET /nfe/relatorio?empresaId=abc123&dataInicial=2024-01-01&dataFinal=2024-12-31&page=1&limit=50
```

```
GET /nfe/relatorio/export
```

Query Parameters:
- `format` (obrigatório) - "excel" ou "pdf"
- Mesmos filtros do endpoint anterior

Exemplo:
```
GET /nfe/relatorio/export?format=excel&empresaId=abc123&dataInicial=2024-01-01
```

## Observações Importantes

### 1. Campo de Status na Empresa

A tabela `empresa` não possui um campo `ativo` ou similar. O endpoint `PATCH /empresa/:id/status` está implementado mas retorna uma mensagem indicando que é necessário adicionar esse campo.

Para adicionar o campo, execute esta migration no Prisma:

```prisma
model empresa {
  // ... campos existentes
  ativo Boolean? @default(true)
}
```

Depois execute:
```bash
npx prisma migrate dev --name add_empresa_ativo
```

### 2. Exportação de Relatórios

A exportação para Excel está implementada como CSV (compatível com Excel).

A exportação para PDF retorna status 501 (Not Implemented) pois requer instalação de bibliotecas adicionais:

```bash
npm install pdfkit
npm install @types/pdfkit --save-dev
```

Ou use Puppeteer para gerar PDFs:

```bash
npm install puppeteer
```

### 3. Autenticação

Todos os endpoints (exceto login) agora requerem autenticação via JWT. O token deve ser enviado no header:

```
Authorization: Bearer {seu_token_jwt}
```

### 4. Situação da NF-e

A situação da NF-e é determinada pelo campo `cstat` da tabela `nfe_evento`:
- `100` ou `150` - Autorizada
- `101` ou `135` - Cancelada
- Códigos iniciados com `2` ou `3` - Rejeitada
- `110`, `301`, `302` - Denegada

### 5. Vinculação Usuário-Empresa

O endpoint `POST /usuario/:id/empresas` remove todas as vinculações existentes e cria novas. Se quiser adicionar sem remover as existentes, modifique o método `vincularEmpresas` no service.

## Testes

Após instalar, teste os endpoints com ferramentas como Postman ou Insomnia:

1. Faça login para obter o token
2. Use o token nos headers das requisições
3. Teste cada endpoint individualmente

## Suporte

Se encontrar erros, verifique:
- Se todos os imports estão corretos
- Se o Prisma está atualizado (`npx prisma generate`)
- Se o banco de dados está rodando
- Se as tabelas existem no banco
