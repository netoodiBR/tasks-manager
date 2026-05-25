import "./globals.css";

export const metadata = {
  title: "Minhas Tarefas",
  description: "Lista de tarefas simples com Next.js e DynamoDB",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
