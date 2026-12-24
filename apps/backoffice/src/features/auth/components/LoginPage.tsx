import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, ArrowRight, HardHat, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { ApiError } from '../../../services/api';
import { authService } from '../auth.service';

const LoginSchema = z.object({
  email: z.string().trim().email('Saisissez une adresse e-mail valide.'),
  password: z.string().min(12, 'Le mot de passe doit contenir au moins 12 caractères.'),
});
type LoginInput = z.infer<typeof LoginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const login = useMutation({
    mutationFn: (input: LoginInput) =>
      authService.login(input.email, input.password),
    onSuccess: (admin) => {
      queryClient.setQueryData(['platform-admin', 'session'], admin);
      navigate('/', { replace: true });
    },
  });
  const form = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: '', password: '' },
  });
  const errorMessage =
    login.error instanceof ApiError && login.error.status === 401
      ? 'Identifiants incorrects ou compte temporairement verrouillé.'
      : login.error?.message;

  return (
    <main className="login-shell">
      <section className="login-brand-panel">
        <div className="login-brand">
          <span className="brand-mark"><HardHat size={22} /></span>
          <span className="brand-copy">
            <strong>BTP Manager</strong>
            <small>CONSOLE PLATEFORME</small>
          </span>
        </div>
        <div className="login-story">
          <span className="eyebrow">OPÉRATIONS CLIENTS</span>
          <h1>Chaque entreprise, son espace. Chaque accès, maîtrisé.</h1>
          <p>
            Provisionnez les entreprises, attribuez leur offre et accompagnez
            l’activation des équipes depuis un point de contrôle unique.
          </p>
        </div>
        <div className="login-security">
          <ShieldCheck size={17} />
          <span>Console réservée au personnel BTP Manager</span>
        </div>
        <div className="brand-decoration" aria-hidden="true">BTP / 01</div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-wrap">
          <div className="login-mobile-brand">
            <span className="brand-mark"><HardHat size={21} /></span>
            <strong>BTP Manager</strong>
          </div>
          <div className="login-heading">
            <span className="eyebrow">ACCÈS INTERNE</span>
            <h2>Connexion</h2>
            <p>Connectez-vous avec votre compte administrateur plateforme.</p>
          </div>
          <form
            className="login-form"
            noValidate
            onSubmit={form.handleSubmit((input) => login.mutate(input))}
          >
            {errorMessage ? (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={17} />
                <span>{errorMessage}</span>
              </div>
            ) : null}
            <label className="field">
              <span>Adresse e-mail</span>
              <input
                autoComplete="username"
                type="email"
                placeholder="prenom.nom@btpmanager.fr"
                {...form.register('email')}
              />
              {form.formState.errors.email ? (
                <small className="field-error">{form.formState.errors.email.message}</small>
              ) : null}
            </label>
            <label className="field">
              <span>Mot de passe</span>
              <input
                autoComplete="current-password"
                type="password"
                placeholder="12 caractères minimum"
                {...form.register('password')}
              />
              {form.formState.errors.password ? (
                <small className="field-error">{form.formState.errors.password.message}</small>
              ) : null}
            </label>
            <button
              className="button button-primary login-submit"
              type="submit"
              disabled={login.isPending}
            >
              {login.isPending ? (
                <><span className="button-spinner" /> Connexion…</>
              ) : (
                <>Accéder au back-office <ArrowRight size={17} /></>
              )}
            </button>
          </form>
          <div className="login-footnote">
            <LockKeyhole size={15} />
            <span>Session sécurisée · expiration automatique après 30 min</span>
          </div>
        </div>
      </section>
    </main>
  );
}
