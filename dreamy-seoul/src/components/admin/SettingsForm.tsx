"use client";

import { useActionState, useState } from "react";
import { updateSettingsAction, type SettingsState } from "@/lib/actions/settings";

const inputClass =
  "w-full rounded-2xl border border-lila bg-white px-4 py-3 text-tinta outline-none focus:border-ciruela focus:ring-2 focus:ring-lila-suave";
const labelClass = "mb-1 block text-sm font-bold text-ciruela";

type Props = {
  settings: {
    whatsapp_number: string;
    instagram_handle: string;
    facebook_url: string | null;
    contact_email: string | null;
    store_tagline: string | null;
  };
};

export default function SettingsForm({ settings }: Props) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(updateSettingsAction, {});

  const [whatsapp, setWhatsapp] = useState(settings.whatsapp_number);
  const [instagram, setInstagram] = useState(settings.instagram_handle);
  const [facebook, setFacebook] = useState(settings.facebook_url ?? "");
  const [email, setEmail] = useState(settings.contact_email ?? "");
  const [tagline, setTagline] = useState(settings.store_tagline ?? "");

  return (
    <form action={action} className="max-w-xl space-y-5 rounded-3xl border border-lila-suave bg-white/70 p-6">
      <div>
        <label htmlFor="whatsapp_number" className={labelClass}>Número de WhatsApp</label>
        <input
          id="whatsapp_number"
          name="whatsapp_number"
          inputMode="tel"
          required
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          className={inputClass}
        />
        <p className="mt-1 text-xs text-tinta/60">
          Es el número al que llegan los pedidos. Puedes escribirlo a 10 dígitos o con código de país.
        </p>
      </div>

      <div>
        <label htmlFor="instagram_handle" className={labelClass}>Usuario de Instagram</label>
        <input
          id="instagram_handle"
          name="instagram_handle"
          required
          value={instagram}
          onChange={(e) => setInstagram(e.target.value)}
          className={inputClass}
        />
        <p className="mt-1 text-xs text-tinta/60">
          Puedes escribirlo como @usuario, usuario o pegar el enlace de tu perfil.
        </p>
      </div>

      <div>
        <label htmlFor="facebook_url" className={labelClass}>Página de Facebook (opcional)</label>
        <input
          id="facebook_url"
          name="facebook_url"
          value={facebook}
          onChange={(e) => setFacebook(e.target.value)}
          placeholder="facebook.com/tupagina"
          className={inputClass}
        />
        <p className="mt-1 text-xs text-tinta/60">
          Pega el enlace de tu página. Si lo dejas vacío, Facebook no se muestra en el sitio.
        </p>
      </div>

      <div>
        <label htmlFor="contact_email" className={labelClass}>Correo de contacto (opcional)</label>
        <input
          id="contact_email"
          name="contact_email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="store_tagline" className={labelClass}>Frase de la tienda (opcional)</label>
        <input
          id="store_tagline"
          name="store_tagline"
          maxLength={80}
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          className={inputClass}
        />
      </div>

      {state.error && (
        <p role="alert" className="rounded-2xl bg-rosa-suave px-4 py-3 text-sm font-semibold text-tinta">
          {state.error}
        </p>
      )}
      {state.saved && !state.error && (
        <p role="status" className="rounded-2xl bg-cielo-suave px-4 py-3 text-sm font-semibold text-ciruela">
          Cambios guardados ✓
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-rosa px-6 py-3 font-bold text-tinta transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Guardando…" : "Guardar cambios"}
      </button>
    </form>
  );
}