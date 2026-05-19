import { colors } from "@/lib/styleConfig";

type ToastTone = "info" | "error";

type ToastProps = {
  message: string | null;
  tone?: ToastTone;
  onDismiss: () => void;
};

export function Toast({ message, tone = "info", onDismiss }: ToastProps) {
  if (!message) {
    return null;
  }

  const config = tone === "error" ? colors.alert.error : colors.alert.info;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md rounded-2xl border px-4 py-3 shadow-[0_20px_60px_rgba(15,23,42,0.22)] backdrop-blur-xl transition">
      <div
        className={`rounded-xl px-4 py-3 border ${config.border} ${config.background} ${config.text}`}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="text-sm leading-6">{message}</p>
          <button
            type="button"
            onClick={onDismiss}
            className={`rounded-full px-2 py-1 text-xs font-medium ${
              tone === "error" ? "text-red-900 hover:bg-red-100" : "text-slate-300 hover:bg-white/10"
            }`}
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
