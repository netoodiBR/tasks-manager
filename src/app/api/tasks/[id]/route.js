import { UpdateCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLE_NAME } from "@/lib/dynamodb";

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { completed, title } = body;

    const updateExpressions = [];
    const expressionValues = {};
    const expressionNames = {};

    if (completed !== undefined) {
      updateExpressions.push("#completed = :completed");
      expressionNames["#completed"] = "completed";
      expressionValues[":completed"] = completed;
    }

    if (title !== undefined) {
      updateExpressions.push("#title = :title");
      expressionNames["#title"] = "title";
      expressionValues[":title"] = title.trim();
    }

    if (updateExpressions.length === 0) {
      return Response.json({ error: "Nenhum campo para atualizar." }, { status: 400 });
    }

    const result = await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { taskId: id },
        UpdateExpression: `SET ${updateExpressions.join(", ")}`,
        ExpressionAttributeNames: expressionNames,
        ExpressionAttributeValues: expressionValues,
        ReturnValues: "ALL_NEW",
      })
    );

    return Response.json({ task: result.Attributes });
  } catch (error) {
    console.error("PUT /api/tasks/[id] error:", error);
    return Response.json({ error: "Erro ao atualizar tarefa." }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    await docClient.send(
      new DeleteCommand({
        TableName: TABLE_NAME,
        Key: { taskId: id },
      })
    );

    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/tasks/[id] error:", error);
    return Response.json({ error: "Erro ao deletar tarefa." }, { status: 500 });
  }
}
