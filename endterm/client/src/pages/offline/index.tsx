import { useEffect } from "react";
import { useNavigate } from "react-router";
import { OfflineNotice } from "@/components/ui/offline-notice";
import { useOnlineStatus } from "@/hooks/use-online-status";

export default function OfflinePage() {
  const online = useOnlineStatus();
  const navigate = useNavigate();

  useEffect(() => {
    if (online && window.history.length > 1) navigate(-1);
  }, [online, navigate]);

  return <OfflineNotice onRetry={() => window.location.reload()} />;
}
