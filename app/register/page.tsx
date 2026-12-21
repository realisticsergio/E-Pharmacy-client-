import Image from 'next/image';

import { Logo } from '@/components/logo';
import { RegisterForm } from '@/components/register-form';

export default function RegisterPage() {
  return (
    <main className="register">
      <div className="register__logo">
        <Logo />
      </div>

      <div className="register__body">
        <div className="register__intro">
          <h1>
            Your medication, delivered Say goodbye to all{' '}
            <span>your healthcare </span>
            worries with us
          </h1>
          <Image
            className="register__pill"
            src="/images/register-pill.png"
            alt=""
            width={179}
            height={175}
            priority
          />
        </div>

        <RegisterForm />
      </div>

      <div className="register__stripes" aria-hidden="true">
        <span className="register__bar register__bar--a" />
        <span className="register__bar register__bar--b" />
        <span className="register__bar register__bar--c" />
      </div>
    </main>
  );
}
