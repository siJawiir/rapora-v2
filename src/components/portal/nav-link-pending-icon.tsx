"use client";

import { Loader2, type LucideIcon } from "lucide-react";
import { useLinkStatus } from "next/link";

interface NavLinkPendingIconProps {
  icon: LucideIcon;
}

export function NavLinkPendingIcon({
  icon: Icon,
}: NavLinkPendingIconProps): React.JSX.Element {
  const { pending } = useLinkStatus();

  if (pending) {
    return <Loader2 className="size-4 shrink-0 animate-spin text-primary" />;
  }

  return <Icon className="size-4 shrink-0" />;
}
