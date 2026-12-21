interface LoadErrorProps {
  title: string;
  message: string;
  onRetry: () => void;
}

/** Error block for a failed API section, with a retry button. */
export function LoadError({ title, message, onRetry }: LoadErrorProps) {
  return (
    <div className="empty-state empty-state--compact" role="alert">
      <h2>{title}</h2>
      <p>{message}</p>
      <button
        className="button button--green load-state__retry"
        type="button"
        onClick={onRetry}
      >
        Try again
      </button>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  message?: string;
  children?: React.ReactNode;
}

/** Neutral "nothing to show" block (empty list, no search matches). */
export function EmptyState({ title, message, children }: EmptyStateProps) {
  return (
    <div className="empty-state empty-state--compact">
      <h2>{title}</h2>
      {message && <p>{message}</p>}
      {children}
    </div>
  );
}

interface SkeletonListProps {
  count: number;
  className: string;
  label: string;
}

/**
 * Placeholder cards shown while a section loads (the production API may
 * need up to ~50 s to wake up). Each card reuses the real card class so the
 * grid keeps its final size and the layout does not jump.
 */
export function SkeletonList({ count, className, label }: SkeletonListProps) {
  return (
    <>
      <span className="visually-hidden" role="status">
        {label}
      </span>
      {Array.from({ length: count }, (_, index) => (
        <div
          aria-hidden="true"
          className={`${className} skeleton`}
          key={index}
        />
      ))}
    </>
  );
}
