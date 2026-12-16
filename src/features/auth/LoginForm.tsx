import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from './authContext';

const RESEND_DELAY_S = 60;

/**
 * Connexion sans mot de passe, en deux étapes : l'adresse e-mail, puis le code
 * reçu. Le code marche partout (application installée, autre appareil) ;
 * le lien de l'e-mail marche aussi s'il est ouvert dans ce navigateur.
 */
export function LoginForm() {
  const { requestCode, verifyCode } = useAuth();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const run = async (op: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await op();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue.');
    } finally {
      setBusy(false);
    }
  };

  const send = () =>
    run(async () => {
      await requestCode(email);
      setStep('code');
      setCode('');
      setCooldown(RESEND_DELAY_S);
    });

  const onEmail = (e: FormEvent) => {
    e.preventDefault();
    void send();
  };

  const onCode = (e: FormEvent) => {
    e.preventDefault();
    void run(() => verifyCode(email, code));
  };

  if (step === 'email') {
    return (
      <form className="login" onSubmit={onEmail}>
        <label className="field">
          <span className="field__label">Adresse e-mail</span>
          <input
            className="field__input"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button className="button" type="submit" disabled={busy || !email.trim()}>
          {busy ? 'Envoi…' : 'Recevoir un code de connexion'}
        </button>
        {error && (
          <p className="login__error" role="alert">
            {error}
          </p>
        )}
      </form>
    );
  }

  return (
    <form className="login" onSubmit={onCode}>
      <p role="status">
        Un code a été envoyé à <strong>{email.trim()}</strong>. Saisis-le ici, ou ouvre le lien de l’e-mail dans ce
        navigateur.
      </p>
      <label className="field">
        <span className="field__label">Code reçu par e-mail</span>
        <input
          className="field__input login__code"
          type="text"
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]{6,12}"
          maxLength={12}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/[^0-9 ]/g, ''))}
          autoFocus
        />
      </label>
      <button className="button" type="submit" disabled={busy || code.replace(/\s/g, '').length < 6}>
        {busy ? 'Vérification…' : 'Se connecter'}
      </button>
      {error && (
        <p className="login__error" role="alert">
          {error}
        </p>
      )}
      <div className="login__links">
        <button type="button" className="link-button" disabled={busy || cooldown > 0} onClick={() => void send()}>
          {cooldown > 0 ? `Renvoyer le code (${cooldown} s)` : 'Renvoyer le code'}
        </button>
        <button type="button" className="link-button" disabled={busy} onClick={() => setStep('email')}>
          Changer d’adresse
        </button>
      </div>
    </form>
  );
}
