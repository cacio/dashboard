# Instalação do Módulo de Configuração NF-e

Este módulo adiciona funcionalidade de gerenciamento de certificados digitais e configurações de email para emissão de NF-e.

## Arquivos Incluídos

- `configuracao-nfe.controller.ts` - Controller com endpoints
- `configuracao-nfe.service.ts` - Service com lógica de negócio
- `configuracao-nfe.dto.ts` - DTOs de validação
- `configuracao-nfe.module.ts` - Módulo NestJS

## Pré-requisitos

### 1. Instalar dependências necessárias

```bash
npm install node-forge
npm install --save-dev @types/node-forge
npm install @nestjs/platform-express
```

### 2. Configurar Multer para upload de arquivos

No arquivo `main.ts`, adicione:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // ... outras configurações ...
  
  app.enableCors();
  
  await app.listen(3000);
}
bootstrap();
```

## Instalação

### 1. Criar diretório do módulo

```bash
mkdir -p src/modules/configuracao-nfe
```

### 2. Copiar arquivos

```bash
cp configuracao-nfe.controller.ts src/modules/configuracao-nfe/
cp configuracao-nfe.service.ts src/modules/configuracao-nfe/
cp configuracao-nfe.dto.ts src/modules/configuracao-nfe/
cp configuracao-nfe.module.ts src/modules/configuracao-nfe/
```

### 3. Registrar o módulo

Edite `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ConfiguracaoNfeModule } from './modules/configuracao-nfe/configuracao-nfe.module';

@Module({
  imports: [
    // ... outros módulos
    ConfiguracaoNfeModule, // Adicione esta linha
  ],
  // ...
})
export class AppModule {}
```

### 4. Verificar o schema do Prisma

Certifique-se de que o model `ConfiguracaoNFe` existe em `prisma/schema.prisma`:

```prisma
model ConfiguracaoNFe {
  id        String  @id @default(uuid()) @db.VarChar(36)
  empresaId String  @unique
  empresa   empresa @relation(fields: [empresaId], references: [id])

  tpAmb  Int
  versao String

  certPfx      Bytes
  certPassword String

  mailFrom     String
  mailSmtp     String
  mailUser     String
  mailPass     String
  mailProtocol String
  mailPort     Int

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

E no model `empresa`, adicione a relação:

```prisma
model empresa {
  // ... campos existentes ...
  ConfiguracaoNFe ConfiguracaoNFe?
}
```

### 5. Gerar cliente Prisma

```bash
npx prisma generate
```

### 6. Reiniciar o backend

```bash
npm run start:dev
```

## Endpoints Disponíveis

### 1. Buscar configuração por empresa

```
GET /configuracao-nfe/empresa/:empresaId
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "empresaId": "uuid",
    "tpAmb": 2,
    "versao": "4.00",
    "mailFrom": "nfe@empresa.com.br",
    "mailSmtp": "smtp.gmail.com",
    "mailUser": "usuario",
    "mailProtocol": "TLS",
    "mailPort": 587,
    "certificadoValidade": {
      "dataValidade": "2025-12-31T23:59:59.000Z",
      "diasRestantes": 180,
      "vencido": false,
      "proximoVencimento": false
    }
  }
}
```

### 2. Criar configuração

```
POST /configuracao-nfe/empresa/:empresaId
Content-Type: multipart/form-data
```

**Body (FormData):**
- `certificado` (file) - Arquivo .pfx do certificado
- `tpAmb` (string) - "1" (Produção) ou "2" (Homologação)
- `versao` (string) - Ex: "4.00"
- `certPassword` (string) - Senha do certificado
- `mailFrom` (string) - Email remetente
- `mailSmtp` (string) - Servidor SMTP
- `mailUser` (string) - Usuário SMTP
- `mailPass` (string) - Senha SMTP
- `mailProtocol` (string) - "SSL", "TLS" ou "NONE"
- `mailPort` (string) - Porta SMTP (ex: "587")

**Resposta:**
```json
{
  "success": true,
  "message": "Configuração criada com sucesso",
  "data": {
    "id": "uuid",
    "empresaId": "uuid"
  }
}
```

### 3. Atualizar configuração

```
PUT /configuracao-nfe/:id
Content-Type: multipart/form-data
```

**Body (FormData):** Mesmos campos do POST, mas todos opcionais.

**Nota:** Para trocar o certificado, envie o arquivo `certificado` e a `certPassword`.

### 4. Verificar validade do certificado

```
GET /configuracao-nfe/:id/validade-certificado
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "dataValidade": "2025-12-31T23:59:59.000Z",
    "diasRestantes": 180,
    "vencido": false,
    "proximoVencimento": false
  }
}
```

## Validação do Certificado

O sistema valida automaticamente:

1. **Formato do arquivo**: Deve ser .pfx
2. **Senha**: Verifica se a senha está correta
3. **Validade**: Extrai a data de validade do certificado
4. **Alertas**:
   - `vencido: true` - Certificado vencido
   - `proximoVencimento: true` - Vence em até 30 dias
   - `diasRestantes` - Dias até o vencimento

## Segurança

### Dados Sensíveis

Os seguintes campos **NÃO** são retornados nas consultas por segurança:
- `certPfx` (conteúdo binário do certificado)
- `certPassword` (senha do certificado)
- `mailPass` (senha do email)

### Armazenamento

- O certificado é armazenado como `LONGBLOB` no MySQL
- As senhas são armazenadas em texto plano (considere criptografar em produção)
- Apenas usuários autenticados podem acessar os endpoints

## Tratamento de Erros

### Certificado Inválido

```json
{
  "statusCode": 400,
  "message": "Certificado inválido ou senha incorreta"
}
```

### Empresa Não Encontrada

```json
{
  "statusCode": 404,
  "message": "Empresa não encontrada"
}
```

### Configuração Já Existe

```json
{
  "statusCode": 400,
  "message": "Empresa já possui configuração de NF-e"
}
```

## Exemplo de Uso no Frontend

```typescript
// Criar configuração
const formData = new FormData();
formData.append('certificado', certificadoFile);
formData.append('tpAmb', '2');
formData.append('versao', '4.00');
formData.append('certPassword', 'senha123');
formData.append('mailFrom', 'nfe@empresa.com.br');
formData.append('mailSmtp', 'smtp.gmail.com');
formData.append('mailUser', 'usuario@gmail.com');
formData.append('mailPass', 'senha_email');
formData.append('mailProtocol', 'TLS');
formData.append('mailPort', '587');

const response = await api.createConfiguracaoNfe(empresaId, formData);
```

## Próximos Passos

1. **Criptografia**: Implementar criptografia para senhas armazenadas
2. **Notificações**: Enviar alertas automáticos quando certificado estiver próximo do vencimento
3. **Histórico**: Manter histórico de certificados anteriores
4. **Validação Adicional**: Verificar se o certificado pertence ao CNPJ da empresa

## Troubleshooting

### Erro: "Cannot find module 'node-forge'"

**Solução:** Instale a dependência:
```bash
npm install node-forge
```

### Erro: "File too large"

**Solução:** Configure o limite de upload no `main.ts`:
```typescript
import { json, urlencoded } from 'express';

app.use(json({ limit: '50mb' }));
app.use(urlencoded({ extended: true, limit: '50mb' }));
```

### Certificado não é validado corretamente

**Solução:** Verifique se o arquivo é um certificado A1 (.pfx) válido e se a senha está correta.

## Suporte

Para dúvidas ou problemas, consulte a documentação do NestJS sobre upload de arquivos:
https://docs.nestjs.com/techniques/file-upload
