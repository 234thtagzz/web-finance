import { CircleAlert, CircleCheck } from "lucide-react";

interface FeedbackBannerProps {
  tone: "success" | "error";
  message: string;
}

export function FeedbackBanner({ tone, message }: FeedbackBannerProps) {
  const isSuccess = tone === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      aria-live={isSuccess ? "polite" : "assertive"}
      className={`flex items-start gap-3 rounded-[6px] border-[3px] border-ink px-4 py-3 shadow-[3px_3px_0_0_#171717] ${
        isSuccess ? "bg-accent-green" : "bg-danger-soft text-danger"
      }`}
    >
      {isSuccess ? (
        <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0" strokeWidth={2.5} />
      ) : (
        <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" strokeWidth={2.5} />
      )}
      <p className="text-sm font-bold leading-relaxed">{message}</p>
    </div>
  );
}
