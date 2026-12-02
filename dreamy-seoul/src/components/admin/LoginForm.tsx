"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/lib/actions/auth";

const initialState: LoginState = {};

export default function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initialState);

  const input =
    "w-full rounded-2xl border border-lila bg-white px-4 py-3 text-tinta outline-none focus:border-ciruela focus:ring-2 focus:ring-lila-suave";

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-bold text-ciruela">
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={input}
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-bold text-ciruela">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={input}
        />
      </div>

      {state.error && (
        <p role="alert" className="rounded-2xl bg-rosa-suave px-4 py-3 text-sm font-semibold text-tinta">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-rosa px-6 py-3 font-bold text-tinta transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}