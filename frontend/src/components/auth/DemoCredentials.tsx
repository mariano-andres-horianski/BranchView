import React from 'react';
import { LucideIcon, Sparkles, ShieldCheck, Briefcase } from 'lucide-react';

export interface DemoAccount {
  username: string;
  password: string;
  title: string;
  subtitleBold?: string;
  badge: string;
  icon: LucideIcon;
  buttonClass: string;
  iconClass: string;
  badgeClass: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    username: 'tour',
    password: 'tour123',
    title: 'Supervisor Demo (Tour Guiado)',
    badge: 'tour / tour123',
    icon: Sparkles,
    buttonClass: 'text-purple-900 bg-purple-50 hover:bg-purple-100 hover:text-purple-950 border-purple-200',
    iconClass: 'text-purple-600',
    badgeClass: 'bg-purple-200/70 text-purple-800',
  },
  {
    username: 'supervisor',
    password: 'admin123',
    title: 'Supervisor:',
    subtitleBold: 'supervisor',
    badge: 'admin123',
    icon: ShieldCheck,
    buttonClass: 'text-slate-700 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border-slate-200',
    iconClass: 'text-blue-600',
    badgeClass: 'bg-slate-200/70 text-slate-600',
  },
  {
    username: 'gerente_centro',
    password: 'gerente123',
    title: 'Gerente Centro (Saludable)',
    badge: 'gerente123',
    icon: Briefcase,
    buttonClass: 'text-slate-700 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 border-slate-200',
    iconClass: 'text-emerald-600',
    badgeClass: 'bg-slate-200/70 text-slate-600',
  },
  {
    username: 'gerente_norte',
    password: 'gerente123',
    title: 'Gerente Constitución (Alertas)',
    badge: 'gerente123',
    icon: Briefcase,
    buttonClass: 'text-slate-700 bg-slate-50 hover:bg-amber-50 hover:text-amber-700 border-slate-200',
    iconClass: 'text-amber-600',
    badgeClass: 'bg-slate-200/70 text-slate-600',
  },
  {
    username: 'gerente_sur',
    password: 'gerente123',
    title: 'Gerente Güemes (Crítica)',
    badge: 'gerente123',
    icon: Briefcase,
    buttonClass: 'text-slate-700 bg-slate-50 hover:bg-red-50 hover:text-red-700 border-slate-200',
    iconClass: 'text-red-600',
    badgeClass: 'bg-slate-200/70 text-slate-600',
  },
];

interface DemoCredentialsProps {
  onSelect: (username: string, password: string) => void;
  disabled?: boolean;
}

export const DemoCredentials: React.FC<DemoCredentialsProps> = ({ onSelect, disabled = false }) => {
  return (
    <section aria-labelledby="demo-credentials-title" className="mt-6 pt-6 border-t border-slate-200">
      <h3
        id="demo-credentials-title"
        className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-center mb-3"
      >
        Credenciales de prueba rápida
      </h3>
      <ul className="grid grid-cols-1 gap-2 m-0 p-0 list-none" role="list">
        {DEMO_ACCOUNTS.map((account) => {
          const Icon = account.icon;
          return (
            <li key={account.username}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSelect(account.username, account.password)}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium border rounded-md transition-colors text-left disabled:opacity-50 ${account.buttonClass}`}
              >
                <span className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 shrink-0 ${account.iconClass}`} aria-hidden="true" />
                  <span>
                    {account.title}
                    {account.subtitleBold && (
                      <>
                        {' '}
                        <strong>{account.subtitleBold}</strong>
                      </>
                    )}
                  </span>
                </span>
                <code className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${account.badgeClass}`}>
                  {account.badge}
                </code>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
