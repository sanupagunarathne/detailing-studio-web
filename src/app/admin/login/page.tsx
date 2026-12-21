import { site } from "@/config/site";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col justify-center px-5">
      <p className="text-sm text-mist">{site.name}</p>
      <h1 className="mt-2 text-3xl font-normal">Admin sign in</h1>
      <LoginForm />
    </main>
  );
}
