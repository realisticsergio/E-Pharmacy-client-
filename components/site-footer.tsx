import Image from 'next/image';
import Link from 'next/link';

import { Logo } from './logo';

const socials = [
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/goITclub/',
    icon: '/icons/facebook.svg',
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/goitclub/',
    icon: '/icons/instagram.svg',
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/c/GoIT',
    icon: '/icons/youtube.svg',
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container container--narrow">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo light />
            <p>
              Get the medicine to help you feel better, get back to your active
              life, and enjoy every moment.
            </p>
          </div>

          <nav className="footer__nav" aria-label="Footer navigation">
            <Link href="/">Home</Link>
            <Link href="/medicine-store">Medicine store</Link>
            <Link href="/medicine">Medicine</Link>
          </nav>

          <div className="footer__socials">
            {socials.map((social) => (
              <a
                aria-label={social.label}
                href={social.href}
                key={social.label}
                rel="noopener noreferrer"
                target="_blank"
              >
                <Image src={social.icon} alt="" width={28} height={28} />
              </a>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <span>© E-Pharmacy 2023. All Rights Reserved</span>
          <Link href="#">Privacy Policy</Link>
          <Link href="#">Terms &amp; Conditions</Link>
        </div>
      </div>
    </footer>
  );
}
