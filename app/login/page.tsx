import { LoginForm } from "./LoginForm";
import { Logo } from "@/components/Logo";

export const metadata = { title: "English Talks — Studio", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; config?: string }> }) {
  const { next, config } = await searchParams;
  const safeNext = next?.startsWith("/studio") ? next : "/studio";
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-sm">
        <div className="mb-10"><Logo size={30} /></div>
        <h1 className="display mb-2 text-[40px]">Studio</h1>
        {config ? (
          <p className="rounded-xl bg-warn-soft px-4 py-3 text-[14px] text-warn">
            Lo Studio non è ancora configurato: va impostata la variabile STUDIO_PASSWORD nell&apos;hosting.
          </p>
        ) : (
          <>
            <p className="mb-6 text-[14px] text-muted">Area riservata alla redazione.</p>
            <LoginForm next={safeNext} />
          </>
        )}
      </div>
    </main>
  );
}
