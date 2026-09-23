import React from 'react';
import { User, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { LoginInput } from './LoginInput';

interface LoginFormProps {
  username: string;
  password: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  error: string | null;
  isLoading: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  username,
  password,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
  error,
  isLoading,
}) => {
  return (
    <form className="space-y-4" onSubmit={onSubmit} noValidate>
      {error && (
        <p
          role="alert"
          className="mb-5 flex items-center gap-3 p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      <fieldset className="space-y-4 border-0 p-0 m-0" disabled={isLoading}>
        <legend className="sr-only">Credenciales de acceso a BranchView</legend>

        <LoginInput
          id="login-username"
          label="Usuario"
          type="text"
          value={username}
          onChange={onUsernameChange}
          placeholder="Ej. supervisor o gerente_centro"
          autoComplete="username"
          required
          icon={User}
          disabled={isLoading}
        />

        <LoginInput
          id="login-password"
          label="Contraseña"
          type="password"
          value={password}
          onChange={onPasswordChange}
          placeholder="••••••••"
          autoComplete="current-password"
          required
          icon={Lock}
          disabled={isLoading}
        />
      </fieldset>

      <footer className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-xs disabled:opacity-50"
        >
          {isLoading ? (
            <span>Iniciando sesión...</span>
          ) : (
            <>
              <span>Ingresar al Sistema</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>
      </footer>
    </form>
  );
};
