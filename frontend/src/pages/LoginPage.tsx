import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { LoginHeader, LoginForm, DemoCredentials } from '../components/auth';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Por favor complete todos los campos');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await apiService.auth.login({ username: username.trim(), password });
      login(data.access_token, data.user);

      if (data.user.rol === 'supervisor') {
        navigate('/branches');
      } else {
        navigate('/dashboard');
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError('Error al iniciar sesión. Verifique sus credenciales.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError(null);
  };

  return (
    <main
      role="main"
      className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8"
    >
      <LoginHeader />

      <section
        aria-label="Formulario de inicio de sesión"
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0"
      >
        <article className="bg-white py-8 px-6 shadow-sm border border-slate-200 rounded-xl sm:px-10">
          <LoginForm
            username={username}
            password={password}
            onUsernameChange={setUsername}
            onPasswordChange={setPassword}
            onSubmit={handleSubmit}
            error={error}
            isLoading={isLoading}
          />

          <DemoCredentials onSelect={handleQuickLogin} disabled={isLoading} />
        </article>
      </section>
    </main>
  );
};
