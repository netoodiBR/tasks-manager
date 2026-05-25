#!/bin/bash
# Script para criar a tabela DynamoDB "Tasks"
# Execute: bash scripts/create-table.sh

REGION=${AWS_REGION:-us-east-1}
TABLE_NAME="Tasks"

echo "Criando tabela '$TABLE_NAME' na região '$REGION'..."

aws dynamodb create-table \
  --table-name "$TABLE_NAME" \
  --attribute-definitions AttributeName=taskId,AttributeType=S \
  --key-schema AttributeName=taskId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region "$REGION"

if [ $? -eq 0 ]; then
  echo "✅ Tabela '$TABLE_NAME' criada com sucesso!"
  echo "Aguardando ficar ativa..."
  aws dynamodb wait table-exists --table-name "$TABLE_NAME" --region "$REGION"
  echo "✅ Tabela está ativa e pronta!"
else
  echo "❌ Erro ao criar tabela. Verifique suas credenciais AWS."
fi
