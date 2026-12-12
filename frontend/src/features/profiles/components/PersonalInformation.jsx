
import { UserRound } from "lucide-react";

const cardClass =
  "min-w-0 rounded-xl border border-ga-line bg-white shadow-[0_1px_2px_#112b3906]";

function CardHeading({ icon, children }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-ga-soft text-ga-action">
        {icon}
      </span>

      <h2 className="text-[16px] font-semibold tracking-[-.022em]">
        {children}
      </h2>
    </div>
  );
}

function Detail({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="mb-1 text-[12px] font-medium text-ga-muted">
        {label}
      </dt>

      <dd className="text-sm font-medium wrap-anywhere text-ga-ink">
        {children}
      </dd>
    </div>
  );
}

export default function PersonalInformation({ profile }) {
  return (
    <section
      className={`${cardClass} p-4 sm:p-5`}
      aria-labelledby="personal-information-title"
    >
      <CardHeading
        icon={<UserRound size={17} />}
      >
        Personal Information
      </CardHeading>

      <dl className="mt-4 grid gap-x-4 gap-y-3.5 border-t border-ga-line pt-4 min-[520px]:grid-cols-2">
        <Detail label="Name">
          {profile.name || "—"}
        </Detail>

        <Detail label="Email Address">
          {profile.email || "—"}
        </Detail>
      </dl>
    </section>
  );
}
