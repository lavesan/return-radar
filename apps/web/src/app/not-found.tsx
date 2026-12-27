import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-start gap-2 py-10">
      <h1 className="text-xl font-semibold text-foreground">Página não encontrada</h1>
      <Link href="/" className="text-sm text-accent underline-offset-4 hover:underline">
        Voltar aos prazos
      </Link>
    </div>
  );
}
