import { ScanCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLE_NAME } from "@/lib/dynamodb";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
  try {
    const result = await docClient.send(
      new ScanCommand({ TableName: TABLE_NAME })
    );

    const tasks = (result.Items || []).sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    return Response.json({ tasks });
  } catch (error) {
    console.error("GET /api/tasks error:", error);
    return Response.json({ error: "Erro ao buscar tarefas." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { title } = body;

    if (!title || !title.trim()) {
      return Response.json(
        { error: "O título é obrigatório." },
        { status: 400 }
      );
    }

    const task = {
      taskId: uuidv4(),
      title: title.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };

    await docClient.send(
      new PutCommand({ TableName: TABLE_NAME, Item: task })
    );

    return Response.json({ task }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks error:", error);
    return Response.json({ error: "Erro ao criar tarefa." }, { status: 500 });
  }
}
