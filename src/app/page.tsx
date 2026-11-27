import { Suspense } from "react";
import { redirect } from "next/navigation";
import { homeFor, requireUser } from "@/lib/auth";

// Le proxy redirige déjà / ; ce composant est une sécurité supplémentaire.
async function RedirectHome() {
  const { role } = await requireUser();
  redirect(homeFor(role));
  return null;
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <RedirectHome />
    </Suspense>
  );
}
