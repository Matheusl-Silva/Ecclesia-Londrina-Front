"use client";

import type { Church } from "@/services/church/types";
import { ChevronRight, MapPin } from "lucide-react";
import { useState } from "react";
import ChurchDetailModal from "./ChurchDetailModal";
import { ChurchLogo } from "./ChurchLogo";

interface ChurchCardProps {
  church: Church;
  index: number;
}

const ChurchCard = ({ church, index }: ChurchCardProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <article
        className="group flex animate-fade-in flex-col overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5"
        style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      >
        <div className="relative h-20 overflow-hidden bg-gradient-to-br from-primary to-[#152f80]">
          <svg
            className="absolute -right-3 -top-3 h-28 w-28 text-white/10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            aria-hidden
          >
            <path d="M12 2v6M9 5h6M5 22V12l7-4 7 4v10M9 22v-5a3 3 0 0 1 6 0v5" />
          </svg>
          <div className="absolute inset-x-0 bottom-0 h-px bg-gold/60" />
        </div>
        <div className="relative -mt-8 flex flex-1 flex-col px-5 pb-5">
          <ChurchLogo logoUrl={church.logoUrl} name={church.name} className="h-16 w-16 ring-4 ring-card" />
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold-dark">{church.neighborhood}</p>
          <h3 className="mt-1 font-serif text-xl font-medium leading-snug text-primary sm:text-2xl">{church.name}</h3>
          <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>
              {church.street}
              {church.number ? `, ${church.number}` : ""}
            </span>
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="mt-5 flex h-11 w-full items-center justify-center gap-1.5 rounded-md border border-primary/30 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
          >
            Ver horários
            <span className="sr-only"> da {church.name}</span>
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </article>

      {isModalOpen && <ChurchDetailModal church={church} onClose={() => setIsModalOpen(false)} />}
    </>
  );
};

export default ChurchCard;
