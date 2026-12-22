"use client";

import {
  Controller,
  useFormContext,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { getFieldError } from "@/components/forms/form-utils";
import {
  InputNumber,
  type InputNumberProps,
} from "@/components/ui/input-number";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormInputNumberProps<T extends FieldValues>
  extends Omit<InputNumberProps, "value" | "onValueChange" | "name"> {
  name: FieldPath<T>;
  label?: string;
  helperText?: string;
  fallbackValue?: number | null;
}

export function FormInputNumber<T extends FieldValues>({
  name,
  label,
  helperText,
  fallbackValue = 0,
  containerClassName,
  required,
  ...props
}: FormInputNumberProps<T>): React.JSX.Element {
  const {
    control,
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

      <Controller
        control={control}
        name={name}
        render={({ field }) => {
          const numValue =
            typeof field.value === "number" && !Number.isNaN(field.value)
              ? field.value
              : null;
          return (
            <InputNumber
              id={name}
              value={numValue}
              aria-invalid={hasError}
              onValueChange={(nextVal) => {
                field.onChange(nextVal ?? fallbackValue);
              }}
              {...props}
            />
          );
        }}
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
