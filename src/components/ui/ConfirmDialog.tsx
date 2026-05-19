import { colors, patterns } from "@/lib/styleConfig";

type ConfirmDialogProps = {
  isOpen: boolean;
  title: string;
  itemLabel: string;
  itemName: string;
  itemTag?: string | null;
  confirmText: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  isOpen,
  title,
  itemLabel,
  itemName,
  itemTag,
  confirmText,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm">
      <div className={`w-full max-w-lg rounded-[2rem] border ${colors.card.border} ${colors.card.background} p-6 shadow-[0_30px_120px_rgba(15,23,42,0.25)]`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className={`text-sm uppercase tracking-[0.28em] ${colors.text.secondary}`}>Confirm deletion</p>
            <h2 className={`mt-2 text-2xl font-semibold tracking-tight ${colors.text.primary}`}>{title}</h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className={`rounded-full border ${colors.button.secondary.border} px-3 py-1 text-sm font-medium ${colors.button.secondary.text} transition ${colors.button.secondary.hover}`}
          >
            Close
          </button>
        </div>

        <div className={`mt-5 rounded-2xl border ${colors.alert.warning.border} ${colors.alert.warning.background} px-4 py-4 text-sm ${colors.alert.warning.text}`}>
          <p className="font-medium">This action cannot be undone.</p>
          <p className="mt-1">
            {itemLabel}: <span className="font-semibold">{itemName}</span>
            {itemTag ? (
              <>
                {" "}
                <span className={`rounded-full bg-opacity-20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide`}>
                  {itemTag}
                </span>
              </>
            ) : null}
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className={patterns.buttonSecondary}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-2xl ${colors.alert.error.background} px-4 py-3 font-medium ${colors.alert.error.text} transition hover:bg-red-700`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
