import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Inkwell — Gestão para Estúdio de Tatuagem" },
      { name: "description", content: "Controle de estoque, equipamentos e tatuagens para tatuadores autônomos." },
    ],
  }),
  component: IndexRedirect,
});

function IndexRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      navigate({ to: data.session ? "/app" : "/auth", replace: true });
    });
    return () => {
      mounted = false;
    };
  }, [navigate]);
  return null;
}
