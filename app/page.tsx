'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { PharmacyCard } from '@/components/pharmacy-card';
import { getCustomerReviews, getNearestPharmacies } from '@/lib/api';
import { demoPharmacies, demoReviews } from '@/lib/demo-data';
import type { CustomerReview, Pharmacy } from '@/lib/types';

const offers = [
  {
    title: 'Huge Sale',
    value: '70%',
    linkLabel: 'Shop now',
    href: '/medicine?discount=70',
  },
  {
    title: 'Secure delivery',
    value: '100%',
    linkLabel: 'Read more',
    href: '#features',
  },
  {
    title: 'Off',
    value: '35%',
    linkLabel: 'Shop now',
    href: '/medicine?discount=35',
  },
];

const features = [
  'Take user orders form online',
  'Create your shop profile',
  'Manage your store',
  'Get more orders',
  'Storage shed',
];

const SECTION_SUBTITLE = 'Search for Medicine, Filter by your location';

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);
}

export default function HomePage() {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>(demoPharmacies);
  const [reviews, setReviews] = useState<CustomerReview[]>(demoReviews);

  useEffect(() => {
    Promise.all([getNearestPharmacies(), getCustomerReviews()])
      .then(([pharmacyResponse, reviewResponse]) => {
        if (pharmacyResponse.data.length) setPharmacies(pharmacyResponse.data);
        if (reviewResponse.data.length) setReviews(reviewResponse.data);
      })
      .catch(() => undefined);
  }, []);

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
        {offers.map((offer, index) => (
          <article className="offer-card" key={offer.title}>
            <div className="offer-card__head">
              <span className="offer-card__number">{index + 1}</span>
              <h2>{offer.title}</h2>
            </div>
            <div className="offer-card__foot">
              <strong>{offer.value}</strong>
              <Link href={offer.href}>{offer.linkLabel}</Link>
            </div>
          </article>
        ))}
      </section>

      <section className="home-section home-stores">
        <header className="home-heading">
          <h2>Your Nearest Medicine Store</h2>
          <p>{SECTION_SUBTITLE}</p>
        </header>
        <div className="home-stores__grid">
          {pharmacies.slice(0, 6).map((pharmacy) => (
            <PharmacyCard key={pharmacy._id} pharmacy={pharmacy} />
          ))}
        </div>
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
        <div className="home-reviews__grid">
          {reviews.slice(0, 3).map((review) => (
            <article className="review-card" key={review._id}>
              {review.photo ? (
                <Image
                  className="review-card__avatar"
                  src={review.photo}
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
              <h3>{review.name}</h3>
              <p>{review.testimonial}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
