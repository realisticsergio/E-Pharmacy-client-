'use client';

import Image from 'next/image';
import Link from 'next/link';

import { EmptyState, LoadError, SkeletonList } from '@/components/load-state';
import { PharmacyCard } from '@/components/pharmacy-card';
import {
  getCustomerReviews,
  getNearestPharmacies,
  getPromoBanners,
} from '@/lib/api';
import { useApiData } from '@/lib/use-api-data';

const features = [
  'Take user orders form online',
  'Create your shop profile',
  'Manage your store',
  'Get more orders',
  'Storage shed',
];

const SECTION_SUBTITLE = 'Search for Medicine, Filter by your location';

// The API stores no review photos; the Figma avatars belong to the seeded
// reviewers, everyone else gets initials.
const REVIEW_AVATARS: Record<string, string> = {
  'Maria Tkachuk': '/images/review-1.png',
  'Sergey Rybachok': '/images/review-2.png',
  'Natalia Chatuk': '/images/review-3.png',
};

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);
}

/** Internal banner links use client routing; anything else is a plain link. */
function isInternalLink(href: string) {
  return href.startsWith('/') && !href.startsWith('//');
}

export default function HomePage() {
  // Independent requests: one failing endpoint never blanks the others.
  const banners = useApiData(getPromoBanners);
  const nearest = useApiData(getNearestPharmacies);
  const reviews = useApiData(getCustomerReviews);

  return (
    <main className="home">
      <section className="home-hero">
        <div className="home-hero__image">
          <Image
            src="/images/hero-capsules.png"
            alt=""
            width={4096}
            height={2896}
            sizes="(max-width: 900px) 100vw, 960px"
            priority
          />
        </div>
        <div className="home-hero__copy">
          <h1>Your medication delivered</h1>
          <p>Say goodbye to all your healthcare worries with us</p>
        </div>
      </section>

      <section className="home-offers" aria-label="Offers">
        {banners.loading && (
          <SkeletonList
            count={3}
            className="offer-card"
            label="Loading offers…"
          />
        )}
        {banners.error && (
          <LoadError
            title="Could not load offers"
            message={banners.error}
            onRetry={banners.retry}
          />
        )}
        {banners.data?.slice(0, 3).map((banner, index) => (
          <article className="offer-card" key={banner._id}>
            <div className="offer-card__head">
              <span className="offer-card__number">{index + 1}</span>
              <h2 className="line-clamp-2" title={banner.title}>
                {banner.title}
              </h2>
            </div>
            <div className="offer-card__foot">
              {banner.discount && <strong>{banner.discount}</strong>}
              {isInternalLink(banner.link) ? (
                <Link href={banner.link}>{banner.buttonText}</Link>
              ) : (
                <a href={banner.link} rel="noopener noreferrer" target="_blank">
                  {banner.buttonText}
                </a>
              )}
            </div>
          </article>
        ))}
      </section>

      <section className="home-section home-stores">
        <header className="home-heading">
          <h2>Your Nearest Medicine Store</h2>
          <p>{SECTION_SUBTITLE}</p>
        </header>
        {nearest.error ? (
          <LoadError
            title="Could not load nearest stores"
            message={nearest.error}
            onRetry={nearest.retry}
          />
        ) : nearest.data?.length === 0 ? (
          <EmptyState
            title="No stores nearby yet"
            message="Please check back later."
          >
            <Link className="text-link" href="/medicine-store">
              See all medicine stores
            </Link>
          </EmptyState>
        ) : (
          <div className="home-stores__grid">
            {nearest.loading ? (
              <SkeletonList
                count={6}
                className="pharmacy-card"
                label="Loading nearest stores…"
              />
            ) : (
              nearest.data?.slice(0, 6).map((pharmacy) => (
                // `/stores/nearest` documents live in a separate collection
                // and have no detail page, so they lead to the store list.
                <PharmacyCard
                  href="/medicine-store"
                  key={pharmacy._id}
                  pharmacy={pharmacy}
                />
              ))
            )}
          </div>
        )}
      </section>

      <section className="home-cta">
        <div className="home-cta__copy">
          <h2>Add the medicines you need online now</h2>
          <p>
            Enjoy the convenience of having your prescriptions filled from home
            by connecting with your community pharmacy through our online
            platform.
          </p>
          <Link className="home-cta__button" href="/medicine-store">
            Buy medicine
          </Link>
        </div>
        <div className="home-cta__image">
          <Image
            src="/images/cta-woman.png"
            alt="Woman ordering medicine on her phone"
            width={600}
            height={406}
            sizes="(max-width: 900px) 100vw, 600px"
          />
        </div>
      </section>

      <ul className="home-features" id="features">
        {features.map((feature) => (
          <li key={feature}>
            <Image src="/icons/lightning.svg" alt="" width={20} height={20} />
            {feature}
          </li>
        ))}
      </ul>

      <section className="home-section home-reviews">
        <header className="home-heading">
          <h2>Reviews</h2>
          <p>{SECTION_SUBTITLE}</p>
        </header>
        {reviews.error ? (
          <LoadError
            title="Could not load reviews"
            message={reviews.error}
            onRetry={reviews.retry}
          />
        ) : reviews.data?.length === 0 ? (
          <EmptyState title="No reviews yet" />
        ) : (
          <div className="home-reviews__grid">
            {reviews.loading ? (
              <SkeletonList
                count={3}
                className="review-card"
                label="Loading reviews…"
              />
            ) : (
              reviews.data?.slice(0, 3).map((review) => {
                const photo = review.photo ?? REVIEW_AVATARS[review.name];
                return (
                  <article className="review-card" key={review._id}>
                    {photo ? (
                      <Image
                        className="review-card__avatar"
                        src={photo}
                        alt=""
                        width={72}
                        height={72}
                        unoptimized
                      />
                    ) : (
                      <span className="review-card__avatar review-card__avatar--initials">
                        {initials(review.name)}
                      </span>
                    )}
                    <h3 className="text-ellipsis" title={review.name}>
                      {review.name}
                    </h3>
                    <p>{review.testimonial}</p>
                  </article>
                );
              })
            )}
          </div>
        )}
      </section>
    </main>
  );
}
