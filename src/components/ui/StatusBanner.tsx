import { colors } from "@/lib/styleConfig";

type StatusBannerTone = "info" | "error";

type StatusBannerProps = {
  message: string | null;
  tone?: StatusBannerTone;
};

export function StatusBanner({ message, tone = "info" }: StatusBannerProps) {
  if (!message) {
    return null;
  }

  const config = tone === "error" ? colors.alert.error : colors.alert.success;

  return (
    <div
      className={`mt-6 rounded-2xl border ${config.border} ${config.background} ${config.text}`}
    >
      {message}
    </div>
  );
}
