import { useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import Loader from "../../../components/Loader";
import MapViewer from "../../../components/MapViewer";
import { useAuth } from "../../auth/context/AuthContext";
import {
  addInterventionNote,
  getInterventionDetails,
  updateInterventionStatus,
} from "../services/intervention.service";

const cardClass =
  "min-w-0 rounded-xl border border-ga-line bg-white p-5 shadow-[0_1px_2px_#112b3906] sm:p-6";

function formatLabel(value = "") {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getNoteAuthor(note, intervention) {
  const authorId = String(note.createdBy?._id ?? note.createdBy ?? "");

  if (authorId && authorId === String(intervention.client?._id ?? intervention.client)) {
    return "Client";
  }

  if (
    authorId &&
    authorId === String(intervention.technician?._id ?? intervention.technician)
  ) {
    return "Technician";
  }

  return "Participant";
}

function StatusBadge({ status }) {
  const colors = {
    pending: "bg-[#fff1d9] text-[#a96714]",
    assigned: "bg-[#edf3f6] text-[#385768]",
    in_progress: "bg-[#e6f0ff] text-[#315b98]",
    completed: "bg-[#e4f4ef] text-[#168475]",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
        colors[status] ?? "bg-[#edf3f6] text-[#385768]"
      }`}
    >
      {formatLabel(status)}
    </span>
  );
}

export default function InterventionDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();

  const {
    data: intervention,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["intervention", id],
    queryFn: () => getInterventionDetails(id),
  });

  const addNoteMutation = useMutation({
    mutationFn: (payload) => addInterventionNote(id, payload),
    onSuccess: async () => {
      setContent("");
      await queryClient.invalidateQueries({
        queryKey: ["intervention", id],
      });
    },
  });

  const statusMutation = useMutation({
    mutationFn: () => updateInterventionStatus(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["intervention", id] }),
        queryClient.invalidateQueries({ queryKey: ["interventions", "my"] }),
      ]);
    },
  });

  function handleSubmit(event) {
    event.preventDefault();

    const noteContent = content.trim();
    if (!noteContent || addNoteMutation.isPending) return;

    addNoteMutation.mutate({ content: noteContent });
  }

  if (isPending) {
    return (
      <div className="flex min-h-40 items-center justify-center" role="status">
        <Loader size={5} />
        <span className="ml-3 text-sm text-ga-muted">
          Loading intervention...
        </span>
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-red-600" role="alert">
        {error.response?.data?.message ?? error.message}
      </p>
    );
  }

  if (!intervention) {
    return (
      <p className="text-sm text-ga-muted" role="status">
        Intervention not found.
      </p>
    );
  }

  const siteName =
    intervention.site?.name ??
    (typeof intervention.site === "string"
      ? `Site ${intervention.site.slice(-6)}`
      : "—");
  const sectorName =
    intervention.secteur?.label ??
    intervention.secteur?.code ??
    (typeof intervention.secteur === "string"
      ? `Sector ${intervention.secteur.slice(-6)}`
      : "—");
  const notes = intervention.note ?? [];
  const history = intervention.history ?? [];
  const statusActionLabel = {
    assigned: "Start intervention",
    in_progress: "Mark as completed",
  }[intervention.status];

  return (
    <div className="w-full">
      <div className="mb-6">
        <Link
          to="/interventions/my"
          className="mb-3 inline-flex text-sm font-medium text-[#168475] hover:underline"
        >
          ← My interventions
        </Link>
        <h1 className="text-[28px] font-bold tracking-[-.045em] sm:text-[32px]">
          Intervention details
        </h1>
        <p className="mt-1.5 text-sm text-ga-muted">
          {intervention.title} · {siteName}
        </p>
      </div>

      <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,1fr)]">
        <section className={cardClass} aria-labelledby="intervention-title">
          <h2
            id="intervention-title"
            className="text-[21px] font-semibold tracking-[-.025em] text-ga-ink"
          >
            {intervention.title}
          </h2>
          <div className="mt-3">
            <StatusBadge status={intervention.status} />
          </div>
          {user?.role === "technician" && statusActionLabel && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => statusMutation.mutate()}
                disabled={statusMutation.isPending}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-[#078477] px-4 text-sm font-semibold text-white transition hover:bg-[#066f64] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {statusMutation.isPending
                  ? "Updating..."
                  : statusActionLabel}
              </button>
              {statusMutation.isError && (
                <p className="mt-2 text-sm text-red-600" role="alert">
                  {statusMutation.error.response?.data?.message ??
                    statusMutation.error.message}
                </p>
              )}
            </div>
          )}

          <dl className="mt-5 space-y-3 text-sm">
            <div>
              <dt className="inline font-medium text-ga-ink">Site: </dt>
              <dd className="inline text-ga-ink">{siteName}</dd>
            </div>
            <div>
              <dt className="inline font-medium text-ga-ink">Sector: </dt>
              <dd className="inline text-ga-ink">{sectorName}</dd>
            </div>
            <div>
              <dt className="inline font-medium text-ga-muted">Description: </dt>
              <dd className="inline leading-6 text-ga-muted">
                {intervention.description}
              </dd>
            </div>
            <div>
              <dt className="inline font-medium text-ga-ink">Reported: </dt>
              <dd className="inline text-ga-muted">
                {formatDate(intervention.createdAt)}
              </dd>
            </div>
            {intervention.technician && (
              <div>
                <dt className="inline font-medium text-ga-ink">Technician: </dt>
                <dd className="inline text-ga-muted">
                  {intervention.technician?.name ??
                    (user?.role === "technician" ? user.name : "Assigned")}
                </dd>
              </div>
            )}
          </dl>
        </section>

        <section aria-label="Intervention location" className="overflow-hidden">
          <MapViewer
            locations={intervention.location}
            heightClass="h-[300px]"
          />
        </section>

        <section className={cardClass} aria-labelledby="notes-title">
          <h2 id="notes-title" className="text-base font-semibold text-ga-ink">
            Notes
          </h2>

          {notes.length === 0 ? (
            <p className="mt-4 text-sm text-ga-muted">
              No notes have been added.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {notes.map((note) => (
                <li key={note._id} className="border-b border-ga-line pb-3 last:border-0">
                  <p className="text-xs text-ga-muted">
                    {getNoteAuthor(note, intervention)} ·{" "}
                    {formatDate(note.createdAt)}
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm text-ga-ink">
                    {note.content}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {intervention.status === "completed" ? (
            <p className="mt-5 text-sm text-ga-muted">
              This intervention is completed, so no more notes can be added.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5">
              <label
                htmlFor="intervention-note"
                className="mb-2 block text-xs font-semibold text-ga-ink"
              >
                Add note
              </label>
              <textarea
                id="intervention-note"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                maxLength={1000}
                rows={3}
                required
                placeholder="Write an observation (1–1000 characters)"
                className="w-full resize-y rounded-lg border border-ga-line bg-[#fcfdfd] px-3 py-2.5 text-sm text-ga-ink outline-none placeholder:text-[#7b9096] focus:border-[#0b8273] focus:ring-3 focus:ring-[#087c6e]/15"
              />
              {addNoteMutation.isError && (
                <p className="mt-2 text-sm text-red-600" role="alert">
                  {addNoteMutation.error.response?.data?.message ??
                    addNoteMutation.error.message}
                </p>
              )}
              {addNoteMutation.isSuccess && (
                <p className="mt-2 text-sm text-[#168475]" role="status">
                  Note added.
                </p>
              )}
              <button
                type="submit"
                disabled={!content.trim() || addNoteMutation.isPending}
                className="mt-3 inline-flex h-10 min-w-[132px] items-center justify-center rounded-lg bg-[#078477] px-4 text-sm font-semibold text-white transition hover:bg-[#066f64] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {addNoteMutation.isPending ? "Adding..." : "Add note"}
              </button>
            </form>
          )}
        </section>

        <section className={cardClass} aria-labelledby="history-title">
          <h2 id="history-title" className="text-base font-semibold text-ga-ink">
            Status history
          </h2>

          {history.length === 0 ? (
            <p className="mt-4 text-sm text-ga-muted">
              No status history available.
            </p>
          ) : (
            <ol className="mt-4 space-y-4">
              {history.map((entry) => (
                <li key={entry._id} className="flex gap-3">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#168475]" />
                  <div>
                    <p className="text-sm font-medium text-ga-ink">
                      {formatLabel(entry.action)} · {formatLabel(entry.user)}
                    </p>
                    <time
                      dateTime={entry.timestamp}
                      className="mt-1 block text-xs text-ga-muted"
                    >
                      {formatDate(entry.timestamp)}
                    </time>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
