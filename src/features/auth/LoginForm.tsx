import { useState } from 'react';
import { useAuth } from './authContext';

/** Connexion sans mot de passe : un lien est envoyé par e-mail. */
export function LoginForm() {
  const { signInWithEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setState('sending');
        try {
          await signInWithEmail(email.trim());
          setState('sent');
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Erreur inconnue');
          setState('error');
        }
      }}
    >
      <label className="field">
        <span className="field__label">Adresse e-mail</span>
        <input
          className="field__input"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <button className="button" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Envoi…' : 'Recevoir un lien de connexion'}
      </button>
      {state === 'sent' && <p role="status">Un lien de connexion t’a été envoyé : ouvre-le sur cet appareil.</p>}
      {state === 'error' && <p role="alert">Échec de l’envoi : {error}</p>}
    </form>
  );
}
