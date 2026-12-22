"use client";

import type { ComponentProps } from "react";
import {
  useFormContext,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { getFieldError } from "@/components/forms/form-utils";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface FormTextareaProps<T extends FieldValues>
  extends Omit<ComponentProps<typeof Textarea>, "name"> {
  name: FieldPath<T>;
  label?: string;
  helperText?: string;
  containerClassName?: string;
}

export function FormTextarea<T extends FieldValues>({
  name,
  label,
  helperText,
  containerClassName,
  className,
  required,
  ...props
}: FormTextareaProps<T>): React.JSX.Element {
  const {
    register,
    formState: { errors },
  } = useFormContext<T>();

  const errorMsg = getFieldError(errors, name);
  const hasError = Boolean(errorMsg);
  const captionText = errorMsg ?? helperText;

  return (
    <div className={cn("space-y-1.5", containerClassName)}>
      {label ? (
        <Label htmlFor={name}>
          <span>{label}</span>
          {required ? <span className="text-destructive">*</span> : null}
        </Label>
      ) : null}

      <Textarea
        id={name}
        {...register(name)}
        aria-invalid={hasError}
        className={className}
        {...props}
      />

      {captionText ? (
        <p
          className={cn(
            "text-[11px]",
            hasError ? "font-medium text-destructive" : "text-muted-foreground"
          )}
        >
          {captionText}
        </p>
      ) : null}
    </div>
  );
}
