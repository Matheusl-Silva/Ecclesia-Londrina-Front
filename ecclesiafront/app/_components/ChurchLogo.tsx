"use client";

import { cn } from "@/lib/utils";
import { Church } from "lucide-react";
import { useState } from "react";

interface ChurchLogoProps {
  logoUrl?: string | null;
  name: string;
  className?: string;
}

/**
 * Selo redondo da paróquia: o logo, quando há um endereço https válido, ou o
 * ícone de igreja. Usa <img> comum de propósito: next/image recusa domínios que
 * não estão no next.config e derrubava a tela.
 */
export function ChurchLogo({ logoUrl, name, className }: ChurchLogoProps) {
  const [failed, setFailed] = useState(false);
  const src = logoUrl && /^https:\/\//i.test(logoUrl) && !failed ? logoUrl : null;


  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-md ring-2 ring-white/80",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          // Se a imagem falhou antes do React assumir a página, o onError não
          // chega a rodar: confere aqui e cai no ícone da igreja.
          ref={(img) => {
            if (img && img.complete && img.naturalWidth === 0) setFailed(true);
          }}
          src={src}
          alt={`Logo da ${name}`}
          className="h-full w-full object-cover"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <Church className="h-1/2 w-1/2 text-primary" strokeWidth={1.6} aria-hidden />
      )}
    </span>
  );
}
