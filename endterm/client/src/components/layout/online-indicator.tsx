import { useEffect, useState } from "react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { cn } from "@/utils/cn";

export function OnlineIndicator() {
  const online = useOnlineStatus();
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    let timer: number;

    function handleOnline() {
      setShowToast(true);
      clearTimeout(timer);
      timer = setTimeout(() => setShowToast(false), 3000);
    }

    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("online", handleOnline);
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      <span
        role="status"
        aria-live="polite"
        title={online ? "Онлайн" : "Офлайн: показываем сохранённые данные"}
        className={cn(
          "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs border",
          online
            ? "border-emerald-500/30 text-emerald-300"
            : "border-amber-500/40 text-amber-300 bg-amber-500/10",
        )}
      >
        <span className={online ? "hidden sm:inline" : ""}>{online ? "Онлайн" : "Офлайн"}</span>
      </span>
      {showToast && online && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 rounded-full bg-emerald-500 text-neutral-950 px-4 py-2 text-sm font-medium shadow-lg"
        >
          Соединение восстановлено
        </div>
      )}
    </>
  );
}
