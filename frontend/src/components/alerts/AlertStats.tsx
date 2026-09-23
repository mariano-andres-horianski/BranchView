import React from 'react';
import { SeverityFilterCard } from './AlertButtons';

export interface AlertStatsProps {
  totalCount: number;
  redCount: number;
  orangeCount: number;
  yellowCount: number;
  activeSeverity: 'todas' | 'roja' | 'naranja' | 'amarilla';
  onSelectSeverity: (severity: 'todas' | 'roja' | 'naranja' | 'amarilla') => void;
}

export const AlertStats: React.FC<AlertStatsProps> = ({
  totalCount,
  redCount,
  orangeCount,
  yellowCount,
  activeSeverity,
  onSelectSeverity,
}) => {
  return (
    <section aria-label="Resumen de alertas y filtros por gravedad">
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 list-none p-0 m-0">
        <li>
          <SeverityFilterCard
            severity="todas"
            isActive={activeSeverity === 'todas'}
            count={totalCount}
            label="Total de Alertas"
            sublabel="Filtrar todas"
            onClick={() => onSelectSeverity('todas')}
          />
        </li>

        <li>
          <SeverityFilterCard
            severity="roja"
            isActive={activeSeverity === 'roja'}
            count={redCount}
            label="Críticas (Rojas)"
            sublabel="Quiebre o pérdida"
            onClick={() =>
              onSelectSeverity(activeSeverity === 'roja' ? 'todas' : 'roja')
            }
          />
        </li>

        <li>
          <SeverityFilterCard
            severity="naranja"
            isActive={activeSeverity === 'naranja'}
            count={orangeCount}
            label="Importantes (Naranjas)"
            sublabel="Margen neto < 10%"
            onClick={() =>
              onSelectSeverity(activeSeverity === 'naranja' ? 'todas' : 'naranja')
            }
          />
        </li>

        <li>
          <SeverityFilterCard
            severity="amarilla"
            isActive={activeSeverity === 'amarilla'}
            count={yellowCount}
            label="Advertencias (Amarillas)"
            sublabel="Stock de seguridad"
            onClick={() =>
              onSelectSeverity(activeSeverity === 'amarilla' ? 'todas' : 'amarilla')
            }
          />
        </li>
      </ul>
    </section>
  );
};
