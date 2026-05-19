import { AuthForm } from "@/components/auth/AuthForm";
import { colors } from "@/lib/styleConfig";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const resolvedSearchParams = await searchParams;
  const nextPath = typeof resolvedSearchParams.next === "string" ? resolvedSearchParams.next : "/contests";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12">
      <section className={`grid w-full gap-8 rounded-[2rem] border ${colors.card.border} ${colors.card.background} p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] lg:grid-cols-[0.9fr_1.1fr] lg:p-10`}>
        <div className="rounded-[1.5rem] bg-gradient-to-br from-slate-950 to-slate-800 p-8 text-white">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Create account</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">Create your Orienteering Navigator account.</h1>
          
        </div>

        <div className={`rounded-[1.5rem] border ${colors.card.border} p-6`}>
          <h2 className={`text-2xl font-semibold ${colors.text.primary}`}>Register</h2>
          <p className={`mt-2 text-sm ${colors.text.secondary}`}>Enter your name, email, and password.</p>
          <div className="mt-6">
            <AuthForm mode="register" nextPath={nextPath} />
          </div>
        </div>
      </section>
    </main>
  );
}
