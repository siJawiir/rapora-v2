import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "group/badge inline-flex h-auto w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border px-2.5 py-0.5 text-[11px] leading-4 font-semibold whitespace-nowrap shadow-none transition-colors select-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "border-primary-solid/20 bg-primary-solid text-white [a]:hover:bg-primary-solid/90",
        secondary:
          "border-border bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "border-rose-500/20 bg-rose-50 text-rose-700 [a]:hover:bg-rose-100/80 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300",
        danger:
          "border-rose-500/20 bg-rose-50 text-rose-700 [a]:hover:bg-rose-100/80 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300",
        success:
          "border-emerald-500/20 bg-emerald-50 text-emerald-700 [a]:hover:bg-emerald-100/80 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300",
        warning:
          "border-amber-500/20 bg-amber-50 text-amber-700 [a]:hover:bg-amber-100/80 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300",
        info:
          "border-blue-500/20 bg-blue-50 text-blue-700 [a]:hover:bg-blue-100/80 dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-blue-300",
        sky:
          "border-sky-500/20 bg-sky-50 text-sky-700 [a]:hover:bg-sky-100/80 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-300",
        purple:
          "border-indigo-500/20 bg-indigo-50 text-indigo-700 [a]:hover:bg-indigo-100/80 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300",
        outline:
          "border-border bg-card text-foreground [a]:hover:bg-muted",
        ghost:
          "border-transparent bg-transparent text-muted-foreground shadow-none [a]:hover:bg-muted",
        link: "border-transparent text-primary underline-offset-4 shadow-none hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants>): React.JSX.Element {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
