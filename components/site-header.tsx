'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { logout } from '@/lib/api';
import type { AuthUser, CartItem } from '@/lib/types';
import { Logo } from './logo';

const navigation = [
  { href: '/', label: 'Home' },
  { href: '/medicine-store', label: 'Medicine store' },
  { href: '/medicine', label: 'Medicine' },
];

function readCartCount() {
  try {
    const cart = JSON.parse(
      window.localStorage.getItem('epharmacy_demo_cart') ?? '[]',
    ) as CartItem[];
    return cart.reduce((total, item) => total + item.quantity, 0);
  } catch {
    return 0;
  }
}

function readUser() {
  try {
    return JSON.parse(
      window.localStorage.getItem('epharmacy_user') ?? 'null',
    ) as AuthUser | null;
  } catch {
    return null;
  }
}

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const sync = () => {
      setCartCount(readCartCount());
      setUser(readUser());
    };

    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('epharmacy-cart-change', sync);
    window.addEventListener('epharmacy-auth-change', sync);

    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('epharmacy-cart-change', sync);
      window.removeEventListener('epharmacy-auth-change', sync);
    };
  }, []);

  return (
    <header className={`site-header ${isHome ? 'site-header--hero' : ''}`}>
      <div className="container container--narrow site-header__inner">
        <Logo light={isHome} />

        <nav
          className={`main-nav ${menuOpen ? 'main-nav--open' : ''}`}
          aria-label="Main navigation"
        >
          {navigation.map((item) => (
            <Link
              className={pathname === item.href ? 'is-active' : ''}
              href={item.href}
              key={item.href}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link className="cart-button" href="/cart" aria-label="Cart">
            <Image src="/icons/cart.svg" alt="" width={44} height={44} />
            <span>{cartCount}</span>
          </Link>

          {user ? (
            <div className="user-area">
              <span className="user-avatar" title={user.name}>
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <button
                className="logout-button"
                type="button"
                onClick={() => void logout()}
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="auth-links">
              <Link className="auth-links__register" href="/register">
                Register
              </Link>
              <Link className="auth-links__login" href="/login">
                Login
              </Link>
            </div>
          )}

          <button
            className="menu-button"
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
