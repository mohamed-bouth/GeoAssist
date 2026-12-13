
import { ShieldCheck } from "lucide-react";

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

      <dd className="text-sm font-medium text-ga-ink">
        {children}
      </dd>
    </div>
  );
}

function Status({ value }) {
  const isActive = value?.toLowerCase() === "active";

  return (
    <span className={`inline-flex items-center gap-1.5 ${isActive ? "text-[#185f50]" : "text-ga-muted"}`}>
      <span className={`size-1.5 rounded-full ${isActive ? "bg-[#23876b]" : "bg-[#71858c]"}`} />
      {value || "Unknown"}
    </span>
  );
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString();
}

export default function AccountInformation({
  profile,
  onAvailabilityChange,
  isAvailabilityPending,
  availabilityError,
}) {
  const coordinates = profile.location?.coordinates;
  const location =
    coordinates?.length === 2
      ? `${coordinates[1].toFixed(4)}, ${coordinates[0].toFixed(4)}`
      : "—";

  return (
    <section
      className={`${cardClass} p-4 sm:p-5`}
      aria-labelledby="account-information-title"
    >
      <CardHeading
        icon={<ShieldCheck size={17} />}
      >
        Account Information
      </CardHeading>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3.5 border-t border-ga-line pt-4">
        <Detail label="Account Role">
          {profile.role || "—"}
        </Detail>

        <Detail label="Account Status">
          <Status value={profile.status} />
        </Detail>

        <Detail label="Availability">
          {profile.role === "technician" ? (
            <div>
              <div className="flex items-center gap-3">
                <span>{profile.availability ? "Available" : "Unavailable"}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(profile.availability)}
                  aria-label="Technician availability"
                  disabled={isAvailabilityPending}
                  onClick={() =>
                    onAvailabilityChange(!profile.availability)
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition disabled:cursor-wait disabled:opacity-60 ${
                    profile.availability ? "bg-[#168475]" : "bg-[#9aaeb3]"
                  }`}
                >
                  <span
                    className={`inline-block size-4 rounded-full bg-white transition-transform ${
                      profile.availability ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
                {isAvailabilityPending && (
                  <span className="text-xs text-ga-muted" role="status">
                    Updating...
                  </span>
                )}
              </div>
              {availabilityError && (
                <p className="mt-1 text-xs text-red-600" role="alert">
                  {availabilityError}
                </p>
              )}
            </div>
          ) : (
            "—"
          )}
        </Detail>

        <Detail label="Location (lat, long)">
          {location}
        </Detail>

        <Detail label="Member Since">
          <time dateTime={profile.createdAt}>
            {formatDate(profile.createdAt)}
          </time>
        </Detail>

        <Detail label="Last Profile Update">
          <time dateTime={profile.updatedAt}>
            {formatDate(profile.updatedAt)}
          </time>
        </Detail>
      </dl>
    </section>
  );
}
