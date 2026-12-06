import { PageLoader } from "@/components/shared/page-loader";

export default function AuthLoading(): React.JSX.Element {
  return <PageLoader fullScreen message="Memuat halaman autentikasi..." />;
}
