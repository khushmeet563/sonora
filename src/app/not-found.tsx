import Link from "next/link";
import { primaryButton } from "@/components/styles";

export default function NotFound() {
  return (
    <main className="page grid min-h-dvh max-w-xl content-center">
      <h1 className="horizon text-4xl">This page does not exist</h1>
      <p className="mt-4 text-lg text-sage">The link may be old, or the collection was removed.</p>
      <Link href="/" className={`mt-7 justify-self-start ${primaryButton}`}>
        Go to home
      </Link>
    </main>
  );
}
