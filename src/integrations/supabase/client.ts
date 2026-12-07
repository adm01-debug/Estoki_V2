// This file reads from Vite environment variables configured in .env
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// O service worker (src/lib/serviceWorker.ts) roda fora do bundle e nao ve
// `import.meta.env`: publica esses dois valores para ele reenviar a fila offline.
try {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem("estoki-supabase-url", SUPABASE_URL ?? "");
    localStorage.setItem("estoki-supabase-anon", SUPABASE_PUBLISHABLE_KEY ?? "");
  }
} catch {
  /* storage bloqueado: o SW cai no reenvio pela pagina */
}

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  throw new Error(
    "Missing Supabase environment variables. Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in .env"
  );
}

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});
