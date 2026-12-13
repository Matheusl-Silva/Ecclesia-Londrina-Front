"use client";

import type { Church } from "@/services/church/types";
import { useState } from "react";
import ChurchDetailModal from "./ChurchDetailModal";

interface ChurchCardProps {
  church: Church;
}

/** Uma paróquia na lista: nome, bairro e endereço. Toque abre os horários. */
const ChurchCard = ({ church }: ChurchCardProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <li className="border-t border-border first:border-t-0">
      <button type="button" onClick={() => setIsModalOpen(true)} className="group block w-full py-3.5 text-left">
        <span className="block text-[1.1rem] font-semibold leading-snug group-hover:underline group-hover:decoration-gold group-hover:underline-offset-[3px]">
          {church.name}
        </span>
        <span className="block text-[0.95rem] leading-snug text-muted-foreground">
          {church.neighborhood}
          {church.street ? `. ${church.street}${church.number ? `, ${church.number}` : ""}` : ""}
        </span>
        <span className="sr-only">Ver os horários</span>
      </button>

      {isModalOpen && <ChurchDetailModal church={church} onClose={() => setIsModalOpen(false)} />}
    </li>
  );
};

export default ChurchCard;
