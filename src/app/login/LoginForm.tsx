"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

export default function LoginForm({ pesan }: { pesan?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <>
      {(state.error || pesan) && (
        <div className="form-error" role="alert">
          {state.error ?? pesan}
        </div>
      )}

      <form action={action}>
        <div className="field">
          <label htmlFor="identifier">Username LMS</label>
          <input
            id="identifier"
            name="identifier"
            type="text"
            autoComplete="username"
            autoCapitalize="off"
            spellCheck={false}
            autoFocus
            required
            placeholder="username LMS"
          />
        </div>

        <div className="field">
          <label htmlFor="password">Kata sandi</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>

        <button className="btn btn--primary" type="submit" disabled={pending} style={{ padding: "10px", width: "100%" }}>
          {pending ? "Memeriksa…" : "Masuk"}
        </button>
      </form>

      <p className="auth__hint">
        Lupa kata sandi? Hubungi admin sekolah.
      </p>
    </>
  );
}