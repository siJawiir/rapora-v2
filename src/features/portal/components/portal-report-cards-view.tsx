import { FileText } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { PortalReportCardItemView } from "@/features/portal/components/portal-report-card-item";
import type { PortalReportCardItem } from "@/features/portal/types/portal.types";

interface PortalReportCardsViewProps {
  cards: PortalReportCardItem[];
  isGuardian: boolean;
}

export function PortalReportCardsView({
  cards,
  isGuardian,
}: PortalReportCardsViewProps): React.JSX.Element {
  if (cards.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="size-6" />}
        title="Belum ada rapor terbit"
        description="Rapor akan tampil otomatis di sini setelah disetujui dan diterbitkan resmi oleh Kepala Sekolah."
      />
    );
  }

  return (
    <div className="space-y-4">
      {cards.map((card) => (
        <PortalReportCardItemView
          key={card.id}
          card={card}
          isGuardian={isGuardian}
        />
      ))}
    </div>
  );
}
