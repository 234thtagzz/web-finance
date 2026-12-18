import { TriangleAlert } from "lucide-react";

export function FormAlert({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-[6px] border-[3px] border-danger bg-danger-soft px-4 py-3"
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-danger" />
      <p className="text-sm font-semibold leading-relaxed text-danger">{message}</p>
    </div>
  );
}
