import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  id: string;
  label?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  className?: string;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  required,
  error,
  helperText,
  className,
  children,
}: FormFieldProps): React.JSX.Element {
  const captionText = error ?? helperText;
  return (
    <div className={cn("space-y-1.5", className)}>
      {label ? (
        <Label htmlFor={id}>
          <span>{label}</span>
          {required ? <span className="text-destructive">*</span> : null}
        </Label>
      ) : null}
      {children}
      {captionText ? (
        <p
          className={cn(
            "text-[11px]",
            error ? "font-medium text-destructive" : "text-muted-foreground"
          )}
        >
          {captionText}
        </p>
      ) : null}
    </div>
  );
}
