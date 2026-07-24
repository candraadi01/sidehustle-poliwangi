import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { createClient } from "@/lib/supabase/server";

export default async function RegisterPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  return (
    <section className="relative flex min-h-[calc(100svh-7rem)] items-center overflow-hidden px-3 py-4 sm:px-6 sm:py-6 lg:min-h-[calc(100vh-80px)] lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(59,130,246,0.10),transparent_28%),radial-gradient(circle_at_85%_75%,rgba(124,58,237,0.09),transparent_28%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div className="relative z-10 mx-auto w-full">
        <AuthForm mode="register" />
      </div>
    </section>
  );
}
