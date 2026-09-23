import React from 'react';
import { Store } from 'lucide-react';

export const LoginHeader: React.FC = () => {
  return (
    <header className="sm:mx-auto sm:w-full sm:max-w-md text-center">
      <figure className="flex justify-center m-0">
        <span
          className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md"
          aria-hidden="true"
        >
          <Store className="w-7 h-7" />
        </span>
      </figure>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
        BranchView
      </h1>
      <p className="mt-1 text-xs text-slate-500 font-medium">
        Sistema Empresarial de Supervisión y Gestión de Sucursales
      </p>
    </header>
  );
};
