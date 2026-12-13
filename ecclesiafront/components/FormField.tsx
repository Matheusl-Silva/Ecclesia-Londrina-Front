import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import type { ReactNode, SelectHTMLAttributes } from "react";

/** Campo de texto padrão do painel: alto (48px), letra de 16px para o celular não dar zoom. */
export const inputClass =
  "h-12 w-full rounded border border-input bg-card px-3.5 text-base text-foreground placeholder:text-muted-foreground/80 disabled:opacity-60 aria-[invalid=true]:border-destructive";

export const selectClass = cn(inputClass, "appearance-none pr-10");

interface FormFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

export function FormField({ id, label, hint, error, optional, className, children }: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-[0.95rem] font-medium text-foreground">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (opcional)</span>}
      </label>
      {children}
      {hint && !error && <p className="text-sm text-muted-foreground">{hint}</p>}
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface NativeSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  children: ReactNode;
}

/** Lista de opções com o seletor do próprio aparelho (o mais fácil de usar no celular). */
export function NativeSelect({ className, children, ...props }: NativeSelectProps) {
  return (
    <div className="relative">
      <select {...props} className={cn(selectClass, className)}>
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
    </div>
  );
}
