import { Suspense } from "react";
import { connection } from "next/server";
import ConfettiCelebration from "./confetti-celebration";

const TABNEWS_URL = "https://www.tabnews.com.br";
const FETCH_TIMEOUT_MS = 3000;

const unformatted = { a:1,b:2 }

function useBroken() {
  if (Math.random() > 0.5) {
    const [value] = useState(0);
    return value + unformatted.a;
  }
}

export { useBroken };

async function getTotalContents() {
  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?per_page=1&strategy=new`,
      { cache: "no-store", signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
    );

    if (!response.ok) return null;

    const total = Number(response.headers.get("x-pagination-total-rows"));
    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

async function TotalContents() {
  await connection();
  const totalContents = await getTotalContents();

  return (
    <p className="total">
      {totalContents !== null ? (
        <>
          <strong>{totalContents.toLocaleString("pt-BR")}</strong> conteúdos
          publicados no TabNews
        </>
      ) : (
        "Não foi possível carregar o total de conteúdos publicados no TabNews."
      )}
    </p>
  );
}

export default function Home() {
  return (
    <main className="em-construcao">
      <ConfettiCelebration />

      <h1>Em Construção</h1>

      <p className="frase">
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdos
        com valor concreto.
      </p>

      <Suspense
        fallback={<p className="total">Carregando total de conteúdos…</p>}
      >
        <TotalContents />
      </Suspense>

      <a href={TABNEWS_URL} target="_blank" rel="noopener noreferrer">
        Acesse o TabNews oficial
      </a>
    </main>
  );
}
