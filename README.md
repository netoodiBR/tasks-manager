# ✅ Tasks App — Next.js + DynamoDB

Lista de tarefas simples com Next.js 14 e Amazon DynamoDB.

---

## 🗂 Estrutura do Projeto

```
tasks-app/
├── scripts/
│   └── create-table.sh        # Script para criar a tabela no DynamoDB
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── tasks/
│   │   │       ├── route.js         # GET /api/tasks | POST /api/tasks
│   │   │       └── [id]/
│   │   │           └── route.js     # PUT /api/tasks/:id | DELETE /api/tasks/:id
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js
│   └── lib/
│       └── dynamodb.js        # Cliente DynamoDB
├── .env.example
├── next.config.js
└── package.json
```

---

## ⚙️ Pré-requisitos

- **Node.js** 18+
- **Conta AWS** com permissão para DynamoDB
- **AWS CLI** instalado (opcional, para criar a tabela via script)

---

## 🛠 Configuração Passo a Passo

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local` com suas credenciais AWS:

```env
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=abc123...
AWS_REGION=us-east-1
DYNAMODB_TABLE_NAME=Tasks
```

> **Como obter as credenciais?**
> 1. Acesse o [AWS IAM Console](https://console.aws.amazon.com/iam/)
> 2. Vá em **Users → seu usuário → Security credentials**
> 3. Clique em **Create access key**
> 4. Copie o `Access key ID` e `Secret access key`

### 3. Criar a tabela no DynamoDB

**Opção A — Via script (recomendado):**

```bash
bash scripts/create-table.sh
```

**Opção B — Via AWS Console:**
1. Acesse o [DynamoDB Console](https://console.aws.amazon.com/dynamodb/)
2. Clique em **Create table**
3. Configure:
   - Table name: `Tasks`
   - Partition key: `taskId` (String)
4. Deixe **Capacity mode** como `On-demand`
5. Clique em **Create table**

**Opção C — Via AWS CLI manualmente:**

```bash
aws dynamodb create-table \
  --table-name Tasks \
  --attribute-definitions AttributeName=taskId,AttributeType=S \
  --key-schema AttributeName=taskId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1
```

### 4. Permissões IAM necessárias

O usuário AWS precisa ter as seguintes permissões para a tabela `Tasks`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:Scan",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem"
      ],
      "Resource": "arn:aws:dynamodb:*:*:table/Tasks"
    }
  ]
}
```

---

## 🚀 Rodando o Projeto

```bash
npm run dev
```

Acesse: **http://localhost:3000**

---

## 📡 API

| Método   | Rota               | Descrição             |
|----------|--------------------|-----------------------|
| `GET`    | `/api/tasks`       | Lista todas as tarefas |
| `POST`   | `/api/tasks`       | Cria nova tarefa       |
| `PUT`    | `/api/tasks/:id`   | Atualiza uma tarefa    |
| `DELETE` | `/api/tasks/:id`   | Deleta uma tarefa      |

### Exemplos com curl

```bash
# Listar tarefas
curl http://localhost:3000/api/tasks

# Criar tarefa
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Minha nova tarefa"}'

# Marcar como concluída
curl -X PUT http://localhost:3000/api/tasks/SEU_TASK_ID \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# Deletar tarefa
curl -X DELETE http://localhost:3000/api/tasks/SEU_TASK_ID
```

---

## 🗄 Estrutura da Tabela DynamoDB

| Campo       | Tipo    | Descrição                  |
|-------------|---------|----------------------------|
| `taskId`    | String  | Partition Key (UUID v4)    |
| `title`     | String  | Título da tarefa           |
| `completed` | Boolean | Status da tarefa           |
| `createdAt` | String  | Data de criação (ISO 8601) |

---

## 🏗 Build para Produção

```bash
npm run build
npm start
```
