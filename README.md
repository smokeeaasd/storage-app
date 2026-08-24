# Cloud Storage Manager

Aplicação web para gerenciamento de arquivos em buckets do Google Cloud Storage (GCS), com suporte a upload drag & drop, listagem interativa, exclusão e download via Signed URLs.

## 🛠️ Tecnologias

- **Next.js 16** (App Router)
- **React 19** & **TypeScript**
- **Tailwind CSS v4**
- **@google-cloud/storage**
- **Bun**

## ⚙️ Variáveis de Ambiente

Crie o arquivo `.env.local` com base no `.env.example`:

```env
GCP_PROJECT_ID=seu-project-id
GCP_BUCKET_NAME=seu-bucket-name
```

## 🚀 Como Executar

```bash
# Instalar dependências
bun install

# Iniciar em desenvolvimento
bun dev

# Build de produção
bun run build
bun start
```
