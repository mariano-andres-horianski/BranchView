import React from 'react';
import { SeverityFilterCard } from './AlertButtons';

export interface AlertStatsProps {
  totalCount: number;
  redCount: number;
  orangeCount: number;
  yellowCount: number;
  activeSeverity: 'all' | 'red' | 'orange' | 'yellow';
  onSelectSeverity: (severity: 'all' | 'red' | 'orange' | 'yellow') => void;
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
    <section aria-label="Alert summary and severity filters">
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 list-none p-0 m-0">
        <li>
          <SeverityFilterCard
            severity="all"
            isActive={activeSeverity === 'all'}
            count={totalCount}
            label="Total Alerts"
            sublabel="Show all"
            onClick={() => onSelectSeverity('all')}
          />
        </li>

        <li>
          <SeverityFilterCard
            severity="red"
            isActive={activeSeverity === 'red'}
            count={redCount}
            label="Critical (Red)"
            sublabel="Stockout or loss"
            onClick={() =>
              onSelectSeverity(activeSeverity === 'red' ? 'all' : 'red')
            }
          />
        </li>

        <li>
          <SeverityFilterCard
            severity="orange"
            isActive={activeSeverity === 'orange'}
            count={orangeCount}
            label="High (Orange)"
            sublabel="Net margin < 10%"
            onClick={() =>
              onSelectSeverity(activeSeverity === 'orange' ? 'all' : 'orange')
            }
          />
        </li>

        <li>
          <SeverityFilterCard
            severity="yellow"
            isActive={activeSeverity === 'yellow'}
            count={yellowCount}
            label="Warnings (Yellow)"
            sublabel="Safety stock"
            onClick={() =>
              onSelectSeverity(activeSeverity === 'yellow' ? 'all' : 'yellow')
            }
          />
        </li>
      </ul>
    </section>
  );
};
