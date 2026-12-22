"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  useFormContext,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { getFieldError } from "@/components/forms/form-utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormInputProps<T extends FieldValues>
  extends Omit<ComponentProps<typeof Input>, "name"> {
  name: FieldPath<T>;
  label?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  containerClassName?: string;
}

export function FormInput<T extends FieldValues>({
  name,
  label,
  helperText,
  leftIcon,
  rightIcon,
  containerClassName,
  className,
  required,
  ...props
}: FormInputProps<T>): React.JSX.Element {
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

      <div className="relative">
        {leftIcon ? (
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground">
            {leftIcon}
          </span>
        ) : null}
        <Input
          id={name}
          {...register(name)}
          aria-invalid={hasError}
          className={cn(
            leftIcon && "pl-10",
            rightIcon && "pr-10",
            className
          )}
          {...props}
        />
        {rightIcon ? (
          <span className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground">
            {rightIcon}
          </span>
        ) : null}
      </div>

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
