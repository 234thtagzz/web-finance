import { UserRound } from "lucide-react";
import { formatJoinDate } from "@/lib/utils/user";
import type { User } from "@/types/auth";

export function ProfileCard({ user }: { user: User }) {
  const joinedAt = formatJoinDate(user.created_at);

  return (
    <section aria-labelledby="profile-heading" className="neo-card flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="neo-border-2 flex size-11 items-center justify-center rounded-[6px] bg-accent-blue">
            <UserRound aria-hidden="true" className="size-5" strokeWidth={2.5} />
          </span>
          <h2 id="profile-heading" className="font-display text-xl font-bold tracking-tight">
            Profil pengguna
          </h2>
        </div>
        <span className="neo-chip bg-surface">Akun</span>
      </div>

      <dl className="flex flex-col divide-y-[2px] divide-ink border-y-[2px] border-ink text-sm">
        <div className="flex justify-between gap-4 py-2.5">
          <dt className="font-semibold text-muted">Nama</dt>
          <dd className="text-right font-bold">{user.name}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2.5">
          <dt className="font-semibold text-muted">Email</dt>
          <dd className="break-all text-right font-bold">{user.email}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2.5">
          <dt className="font-semibold text-muted">ID pengguna</dt>
          <dd className="text-right font-bold">#{user.id}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2.5">
          <dt className="font-semibold text-muted">Terdaftar</dt>
          <dd className="text-right font-bold">{joinedAt}</dd>
        </div>
      </dl>
    </section>
  );
}
