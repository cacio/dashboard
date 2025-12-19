# Instalação do Módulo Dashboard (Estatísticas)

Este módulo fornece estatísticas em tempo real para o dashboard administrativo.

## 📋 Pré-requisitos

- Backend NestJS rodando
- Prisma configurado e conectado ao banco MySQL
- Módulo de autenticação funcionando (AuthGuard)

## 🚀 Instalação Passo a Passo

### 1. Criar o diretório do módulo

```bash
cd src/modules
mkdir dashboard
cd dashboard
```

### 2. Copiar os arquivos

Copie os 3 arquivos do módulo para `src/modules/dashboard/`:

```bash
# A partir da pasta backend_endpoints_novos/
cp dashboard.controller.ts /caminho/do/seu/backend/src/modules/dashboard/
cp dashboard.service.ts /caminho/do/seu/backend/src/modules/dashboard/
cp dashboard.module.ts /caminho/do/seu/backend/src/modules/dashboard/
```

### 3. Registrar o módulo no App Module

Edite o arquivo `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { UsuarioModule } from './modules/usuario/usuario.module';
import { EmpresaModule } from './modules/empresa/empresa.module';
import { DashboardModule } from './modules/dashboard/dashboard.module'; // ← ADICIONE ESTA LINHA
// ... outros imports

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    UsuarioModule,
    EmpresaModule,
    DashboardModule, // ← ADICIONE ESTA LINHA
    // ... outros módulos
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

### 4. Verificar estrutura do Prisma Schema

Certifique-se de que seu `prisma/schema.prisma` possui os models necessários:

```prisma
model empresa {
  id     String  @id @default(uuid()) @db.VarChar(36)
  cnpj   String? @db.VarChar(14)
  xnome  String? @db.VarChar(60)
  // ... outros campos
}

model usuario {
  id         String              @id @default(uuid()) @db.VarChar(36)
  nome       String?             @db.VarChar(45)
  email      String?             @db.VarChar(100)
  user_ativo usuario_user_ativo? @default(N)
  // ... outros campos
}

enum usuario_user_ativo {
  S
  N
}

model nfe {
  id    String    @id @default(uuid()) @db.VarChar(36)
  dhemi DateTime? @db.DateTime(0)
  // ... outros campos
}
```

### 5. Reiniciar o backend

```bash
# Parar o servidor (Ctrl+C)

# Reiniciar
npm run start:dev
```

### 6. Testar o endpoint

Após reiniciar, teste o endpoint:

```bash
# Obter token de autenticação primeiro
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "seu_email@exemplo.com",
    "password": "sua_senha",
    "cnpj": "12345678901234"
  }'

# Usar o token retornado para testar estatísticas
curl -X GET http://localhost:3000/dashboard/estatisticas \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

**Resposta esperada:**

```json
{
  "success": true,
  "data": {
    "totalEmpresas": 5,
    "totalUsuariosAtivos": 12,
    "totalNfe": 1523,
    "nfeEsteMes": 87
  }
}
```

## 📊 O que o endpoint retorna

### GET /dashboard/estatisticas

**Autenticação:** Requerida (Bearer Token)

**Resposta:**

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `totalEmpresas` | number | Total de empresas cadastradas |
| `totalUsuariosAtivos` | number | Usuários com `user_ativo = 'S'` |
| `totalNfe` | number | Total de NF-e emitidas (todas) |
| `nfeEsteMes` | number | NF-e emitidas no mês atual |

## 🔍 Como funciona

### DashboardService

O service faz 4 consultas ao banco:

```typescript
// 1. Contar todas as empresas
const totalEmpresas = await this.prisma.empresa.count();

// 2. Contar usuários ativos
const totalUsuariosAtivos = await this.prisma.usuario.count({
  where: { user_ativo: 'S' }
});

// 3. Contar todas as NF-e
const totalNfe = await this.prisma.nfe.count();

// 4. Contar NF-e do mês atual
const nfeEsteMes = await this.prisma.nfe.count({
  where: {
    dhemi: {
      gte: primeiroDiaMes,
      lte: ultimoDiaMes,
    }
  }
});
```

## ⚠️ Troubleshooting

### Erro: "Cannot find module './dashboard/dashboard.module'"

**Causa:** Arquivos não foram copiados corretamente

**Solução:**
```bash
# Verificar se os arquivos existem
ls -la src/modules/dashboard/
# Deve mostrar: dashboard.controller.ts, dashboard.service.ts, dashboard.module.ts
```

### Erro: "PrismaService is not defined"

**Causa:** PrismaModule não está importado

**Solução:** Verifique se o `dashboard.module.ts` importa o PrismaModule:

```typescript
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule], // ← Deve estar aqui
  // ...
})
```

### Erro: "Column 'user_ativo' not found"

**Causa:** Seu banco de dados usa nome diferente para o campo de status do usuário

**Solução:** Edite `dashboard.service.ts` e ajuste o campo:

```typescript
// Se seu campo for 'ativo' ao invés de 'user_ativo'
const totalUsuariosAtivos = await this.prisma.usuario.count({
  where: { ativo: true } // ou o nome correto do seu campo
});
```

### Erro: "Cannot read property 'dhemi' of undefined"

**Causa:** Campo de data da NF-e tem nome diferente

**Solução:** Verifique o nome correto no seu schema e ajuste:

```typescript
// Se o campo for 'dataEmissao' ao invés de 'dhemi'
where: {
  dataEmissao: { // ← ajuste aqui
    gte: primeiroDiaMes,
    lte: ultimoDiaMes,
  }
}
```

### Dashboard mostra "0" em todos os cards

**Causa:** Banco de dados vazio ou endpoint não está sendo chamado

**Solução:**
1. Verifique se há dados no banco:
```sql
SELECT COUNT(*) FROM empresa;
SELECT COUNT(*) FROM usuario WHERE user_ativo = 'S';
SELECT COUNT(*) FROM nfe;
```

2. Abra o console do navegador (F12) e veja se há erros na requisição

3. Verifique se a URL da API está correta no frontend:
```typescript
// client/src/lib/api.ts
const API_BASE_URL = 'http://localhost:3000'; // ← deve apontar para seu backend
```

## 🎯 Próximos Passos

Após instalar o módulo Dashboard, você pode:

1. **Adicionar cache**: Implementar cache Redis para não consultar o banco a cada requisição
2. **Adicionar mais métricas**: NF-e por status, empresas por UF, etc.
3. **Criar gráficos**: Endpoint para retornar dados de gráficos (NF-e por mês, etc.)

## 📝 Estrutura Final

Após a instalação, sua estrutura deve estar assim:

```
src/
├── modules/
│   ├── auth/
│   ├── usuario/
│   ├── empresa/
│   ├── dashboard/           ← NOVO
│   │   ├── dashboard.controller.ts
│   │   ├── dashboard.service.ts
│   │   └── dashboard.module.ts
│   └── prisma/
└── app.module.ts            ← MODIFICADO (importa DashboardModule)
```

## ✅ Checklist de Instalação

- [ ] Criar diretório `src/modules/dashboard/`
- [ ] Copiar os 3 arquivos do módulo
- [ ] Adicionar `DashboardModule` no `app.module.ts`
- [ ] Verificar schema do Prisma
- [ ] Reiniciar o backend
- [ ] Testar endpoint com curl ou Postman
- [ ] Verificar se o dashboard frontend carrega os dados

## 🆘 Suporte

Se continuar com problemas:

1. Verifique os logs do backend ao iniciar
2. Teste o endpoint diretamente (curl/Postman)
3. Verifique se o AuthGuard está funcionando
4. Confirme que o PrismaService está configurado corretamente

---

**Dica:** Após instalar, o dashboard deve carregar as estatísticas automaticamente ao fazer login! 🎉
