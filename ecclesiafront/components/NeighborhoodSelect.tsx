import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

interface NeighborhoodSelectProps {
  id: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  className?: string;
}

/** Lista de bairros. Usa o seletor do próprio celular, que é o mais fácil de tocar. */
export function NeighborhoodSelect({ id, value, options, onChange, className }: NeighborhoodSelectProps) {
  return (
    <div className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        Bairro
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full appearance-none rounded border border-input bg-background pl-3 pr-10 text-[1.0625rem] text-foreground"
      >
        <option value="">Todos os bairros</option>
        {options.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground"
        aria-hidden
      />
    </div>
  );
}
