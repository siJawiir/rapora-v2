import { PageLoader } from "@/components/shared/page-loader";

export default function RootLoading(): React.JSX.Element {
  return <PageLoader fullScreen message="Memuat aplikasi..." />;
}
