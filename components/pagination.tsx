import Image from 'next/image';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

type ArrowKind = 'first' | 'prev' | 'next' | 'last';

const arrows: Record<
  ArrowKind,
  { label: string; double: boolean; direction: 'left' | 'right' }
> = {
  first: { label: 'First page', double: true, direction: 'left' },
  prev: { label: 'Previous page', double: false, direction: 'left' },
  next: { label: 'Next page', double: false, direction: 'right' },
  last: { label: 'Last page', double: true, direction: 'right' },
};

/**
 * The Figma arrows come as two artworks per shape: a right-pointing one with a
 * stronger stroke (active) and a left-pointing one with a faint stroke
 * (inactive). The opposite direction is the same artwork mirrored.
 */
function arrowIcon(kind: ArrowKind, enabled: boolean) {
  const { double, direction } = arrows[kind];
  const activeArtwork = double ? 'last' : 'next';
  const inactiveArtwork = double ? 'first' : 'prev';
  const artwork = enabled ? activeArtwork : inactiveArtwork;
  const pointsRight = direction === 'right';
  const mirrored = enabled ? !pointsRight : pointsRight;

  return { src: `/icons/pg-${artwork}.svg`, mirrored };
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const windowSize = Math.min(3, totalPages);
  const start = Math.max(1, Math.min(page - 1, totalPages - windowSize + 1));
  const numbers = Array.from(
    { length: windowSize },
    (_, index) => start + index,
  );
  const hasMore = numbers[numbers.length - 1] < totalPages;

  const renderArrow = (kind: ArrowKind, target: number, enabled: boolean) => {
    const icon = arrowIcon(kind, enabled);

    return (
      <button
        aria-label={arrows[kind].label}
        className="pagination__arrow"
        disabled={!enabled}
        onClick={() => onChange(target)}
        type="button"
      >
        <Image
          alt=""
          className={icon.mirrored ? 'is-mirrored' : ''}
          height={44}
          src={icon.src}
          width={44}
        />
      </button>
    );
  };

  return (
    <nav className="pagination" aria-label="Pagination">
      <div className="pagination__group">
        {renderArrow('first', 1, page > 1)}
        {renderArrow('prev', page - 1, page > 1)}
      </div>

      <div className="pagination__numbers">
        {numbers.map((number) => (
          <button
            aria-current={number === page ? 'page' : undefined}
            className={number === page ? 'is-active' : ''}
            key={number}
            onClick={() => onChange(number)}
            type="button"
          >
            {number}
          </button>
        ))}
        {hasMore && (
          <span className="pagination__gap" aria-hidden="true">
            ...
          </span>
        )}
      </div>

      <div className="pagination__group">
        {renderArrow('next', page + 1, page < totalPages)}
        {renderArrow('last', totalPages, page < totalPages)}
      </div>
    </nav>
  );
}
