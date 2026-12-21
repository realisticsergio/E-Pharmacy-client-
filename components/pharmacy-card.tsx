import Image from 'next/image';
import Link from 'next/link';

import { formatRating } from '@/lib/format';
import type { Pharmacy } from '@/lib/types';

interface PharmacyCardProps {
  pharmacy: Pharmacy;
  showVisitButton?: boolean;
}

export function PharmacyCard({
  pharmacy,
  showVisitButton = false,
}: PharmacyCardProps) {
  const rating = formatRating(pharmacy.rating);

  return (
    <article className="pharmacy-card">
      <Link
        aria-label={`${pharmacy.name} details`}
        className="pharmacy-card__link"
        href={`/medicine-store/${pharmacy._id}`}
      />

      <span className="pharmacy-card__stripe pharmacy-card__stripe--one" />
      <span className="pharmacy-card__stripe pharmacy-card__stripe--two" />
      <span className="pharmacy-card__stripe pharmacy-card__stripe--three" />

      <h3 title={pharmacy.name}>{pharmacy.name}</h3>

      <div className="pharmacy-card__meta">
        {rating && (
          <span className="pharmacy-card__rating">
            <Image src="/icons/star.svg" alt="" width={16} height={16} />
            {rating}
          </span>
        )}
        {pharmacy.status && (
          <span
            className={`status-badge ${
              pharmacy.status === 'OPEN' ? 'is-open' : 'is-closed'
            }`}
          >
            {pharmacy.status === 'OPEN' ? 'open' : 'close'}
          </span>
        )}
      </div>

      <div className="pharmacy-card__row">
        <Image src="/icons/map-pin.svg" alt="" width={18} height={18} />
        <p>
          <span className="text-ellipsis" title={pharmacy.address}>
            {pharmacy.address}
          </span>
          <span className="text-ellipsis" title={pharmacy.city}>
            {pharmacy.city}
          </span>
        </p>
      </div>

      <div className="pharmacy-card__row">
        <Image src="/icons/phone.svg" alt="" width={18} height={18} />
        <p className="text-ellipsis" title={pharmacy.phone}>
          {pharmacy.phone}
        </p>
      </div>

      {showVisitButton && (
        <Link
          className="pharmacy-card__visit"
          href={`/medicine-store/${pharmacy._id}`}
        >
          Visit Store
        </Link>
      )}
    </article>
  );
}
