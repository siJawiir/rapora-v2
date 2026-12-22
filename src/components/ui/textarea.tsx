"use client";

import * as React from "react";
import { Scrollable } from "@/components/ui/scrollable";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.ComponentProps<"textarea"> {
  containerClassName?: string;
  autoGrow?: boolean;
}

function assignTextareaRef(
  forwardedRef: React.ForwardedRef<HTMLTextAreaElement>,
  innerRef: React.RefObject<HTMLTextAreaElement | null>,
  node: HTMLTextAreaElement | null
): void {
  innerRef.current = node;
  if (typeof forwardedRef === "function") {
    forwardedRef(node);
  } else if (forwardedRef) {
    forwardedRef.current = node;
  }
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      containerClassName,
      autoGrow = false,
      rows,
      disabled,
      style,
      ...props
    },
    ref
  ): React.JSX.Element => {
    const innerRef = React.useRef<HTMLTextAreaElement | null>(null);
    const mergedStyle: React.CSSProperties | undefined = rows
      ? { minHeight: `${rows * 1.45 + 1.25}rem`, ...style }
      : style;

    return (
      <Scrollable
        data-slot="textarea"
        onClick={() => {
          if (!disabled) {
            innerRef.current?.focus();
          }
        }}
        className={cn(
          "w-full cursor-text rounded-3xl border border-border bg-card transition-colors",
          "focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/20",
          "has-[textarea[aria-invalid=true]]:border-destructive has-[textarea[aria-invalid=true]]:ring-3 has-[textarea[aria-invalid=true]]:ring-destructive/20",
          disabled && "cursor-not-allowed bg-muted/60 opacity-70",
          !autoGrow && "max-h-56",
          containerClassName
        )}
      >
        <textarea
          ref={(node) => {
            assignTextareaRef(ref, innerRef, node);
          }}
          rows={rows}
          disabled={disabled}
          style={mergedStyle}
          data-slot="textarea-input"
          className={cn(
            "textarea-autogrow block w-full resize-none border-0 bg-transparent px-4 py-3 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:text-muted-foreground",
            !rows && "min-h-24",
            className
          )}
          {...props}
        />
      </Scrollable>
    );
  }
);

Textarea.displayName = "Textarea";
