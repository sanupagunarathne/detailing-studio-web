"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-8 space-y-5">
      <div>
        <label htmlFor="password" className="text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field mt-2"
          aria-invalid={!!state.error} aria-describedby={state.error ? "login-error" : undefined} />
      </div>
      {state.error && <p id="login-error" role="alert" className="text-sm text-[#f08a94]">{state.error}</p>}
      <button className="btn btn-primary" disabled={pending}>{pending ? "Checking" : "Sign in"}</button>
    </form>
  );
}
