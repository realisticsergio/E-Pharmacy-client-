'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { logout } from '@/lib/api';
import type { AuthUser, CartItem } from '@/lib/types';
import { AuthModal } from './auth-modal';
import { Logo } from './logo';

const navigation = [
  { href: '/', label: 'Home' },
  { href: '/medicine-store', label: 'Medicine store' },
  { href: '/medicine', label: 'Medicine' },
];

// Home matches only `/`; other sections stay active on their nested routes
// (`/medicine/[id]`), and the `/` guard keeps `/medicine` from matching
// `/medicine-store`.
function isActiveLink(pathname: string, href: string) {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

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
  const closeMenu = () => setMenuOpen(false);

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

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth > 900) {
        setMenuOpen(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  return (
    <>
      <header className={`site-header ${isHome ? 'site-header--hero' : ''}`}>
        <div className="container container--narrow site-header__inner">
          <Logo light={isHome} />

          <nav className="main-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <Link
                aria-current={
                  isActiveLink(pathname, item.href) ? 'page' : undefined
                }
                className={isActiveLink(pathname, item.href) ? 'is-active' : ''}
                href={item.href}
                key={item.href}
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
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <span aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      {menuOpen ? (
        <div
          className="drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            className="drawer__overlay"
            type="button"
            aria-label="Close menu"
            onClick={closeMenu}
          />
          <aside className="drawer__panel">
            <button
              className="drawer__close"
              type="button"
              aria-label="Close menu"
              onClick={closeMenu}
            >
              <Image
                src="/icons/menu-close.svg"
                alt=""
                width={32}
                height={32}
              />
            </button>

            <nav className="drawer__nav" aria-label="Mobile navigation">
              {navigation.map((item) => (
                <Link
                  aria-current={
                    isActiveLink(pathname, item.href) ? 'page' : undefined
                  }
                  className={
                    isActiveLink(pathname, item.href) ? 'is-active' : ''
                  }
                  href={item.href}
                  key={item.href}
                  onClick={closeMenu}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="drawer__actions">
              {user ? (
                <button
                  className="drawer__button"
                  type="button"
                  onClick={() => {
                    closeMenu();
                    void logout();
                  }}
                >
                  Log out
                </button>
              ) : (
                <>
                  <Link
                    className="drawer__button"
                    href="/register"
                    onClick={closeMenu}
                  >
                    Register
                  </Link>
                  <Link
                    className="drawer__link"
                    href="/login"
                    onClick={closeMenu}
                  >
                    Login
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>
      ) : null}
      <AuthModal />
    </>
  );
}
