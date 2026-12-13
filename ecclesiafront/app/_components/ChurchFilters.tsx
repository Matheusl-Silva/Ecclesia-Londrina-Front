"use client";

import { NeighborhoodSelect } from "@/components/NeighborhoodSelect";
import { debounce } from "@nathanmgalante/n-js-utils";
import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

interface ChurchFilterProps {
  neighborhoodList: string[];
}

const ChurchFilters = ({ neighborhoodList }: ChurchFilterProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(searchParams.get("search") || "");
  const neighborhoods = Array.isArray(neighborhoodList) ? neighborhoodList : [];

  const updateUrl = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const query = params.toString();
    startTransition(() => {
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  };

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    debounce("church-search", () => updateUrl("search", value.trim()), 500);
  };

  return (
    <div
      role="search"
      aria-busy={isPending}
      className={`flex flex-col gap-3 sm:flex-row ${isPending ? "opacity-70" : ""} transition-opacity`}
    >
      <div className="relative flex-1">
        <label htmlFor="busca-paroquia" className="sr-only">
          Buscar por nome ou bairro
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          id="busca-paroquia"
          type="search"
          placeholder="Buscar por nome ou bairro"
          value={searchValue}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="h-12 w-full rounded border border-input bg-background pl-10 pr-3 text-[1.0625rem] text-foreground placeholder:text-muted-foreground"
        />
      </div>
      <NeighborhoodSelect
        id="bairro-paroquias"
        value={searchParams.get("neighborhood") || ""}
        options={neighborhoods}
        onChange={(value) => updateUrl("neighborhood", value)}
        className="sm:w-56"
      />
    </div>
  );
};

export default ChurchFilters;
