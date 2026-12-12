import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export interface TourStep {
  id: string;
  title: string;
  content: string;
  targetSelector?: string;
  iconName?: string;
}

interface TourContextType {
  isTourActive: boolean;
  currentStep: number;
  steps: TourStep[];
  isWelcomeOpen: boolean;
  startTour: () => void;
  nextStep: () => void;
  prevStep: () => void;
  skipTour: () => void;
  completeTour: () => void;
  openWelcome: () => void;
  closeWelcome: (dontAskAgain?: boolean) => void;
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to the Supervisor Hub',
    content:
      'As a supervisor, you have network-wide oversight of all branches, with real-time visibility into financials, supply stock, and operational alerts.',
    iconName: 'Sparkles',
  },
  {
    id: 'search-filters',
    title: 'Quick Search & Filters',
    content:
      'Use this panel to filter operational branches, view the entire network (including closed branches), or quickly focus on those with active alerts. You can also search by address or manager name.',
    targetSelector: '[data-tour="search-filters"]',
    iconName: 'Filter',
  },
  {
    id: 'branch-card',
    title: 'Branch Metrics & Financial Health',
    content:
      'Each card summarizes monthly revenue and Net Margin. The status indicator adapts automatically: green (healthy >= 10%), amber/orange (< 10%), or critical red (zero or negative profit).',
    targetSelector: '[data-tour="branch-card"]',
    iconName: 'TrendingUp',
  },
  {
    id: 'compare-mode',
    title: 'Multi-Branch Comparison',
    content:
      'Check 2 or more branches and click "Compare Branches" to open the comparative dashboard with interactive analytics charts and revenue rankings.',
    targetSelector: '[data-tour="compare-mode"]',
    iconName: 'CheckSquare',
  },
  {
    id: 'alerts-link',
    title: 'Operational Alerts Monitoring',
    content:
      'Open the Alerts center from the sidebar to review infrastructure incidents, stock shortages, and profitability deviations. Automated alerts resolve automatically once the branch recovers.',
    targetSelector: '[data-tour="alerts-link"]',
    iconName: 'AlertTriangle',
  },
  {
    id: 'add-branch',
    title: 'Branch Management & Creation',
    content:
      'You can create new branches and assign a manager, or open "View Dashboard" on any branch to audit its 24-month financial history and active staff roster.',
    targetSelector: '[data-tour="add-branch"]',
    iconName: 'Building2',
  },
];

const TourContext = createContext<TourContextType | undefined>(undefined);

export const TourProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [isTourActive, setIsTourActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(false);

  // Check if tour should be automatically suggested on login
  useEffect(() => {
    if (isAuthenticated && user && user.role === 'supervisor') {
      const tourKey = `branchview_tour_dismissed_${user.id}`;
      const isDismissed = localStorage.getItem(tourKey);

      // If user is 'tour', always suggest it on clean login unless already dismissed
      if (user.username === 'tour' && !isDismissed) {
        setIsWelcomeOpen(true);
      }
    } else {
      setIsTourActive(false);
      setIsWelcomeOpen(false);
    }
  }, [isAuthenticated, user]);

  const startTour = () => {
    setIsWelcomeOpen(false);
    setCurrentStep(0);
    setIsTourActive(true);
  };

  const nextStep = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      completeTour();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const skipTour = () => {
    setIsTourActive(false);
    if (user) {
      localStorage.setItem(`branchview_tour_dismissed_${user.id}`, 'true');
    }
  };

  const completeTour = () => {
    setIsTourActive(false);
    if (user) {
      localStorage.setItem(`branchview_tour_completed_${user.id}`, 'true');
      localStorage.setItem(`branchview_tour_dismissed_${user.id}`, 'true');
    }
  };

  const openWelcome = () => {
    setIsWelcomeOpen(true);
  };

  const closeWelcome = (dontAskAgain = false) => {
    setIsWelcomeOpen(false);
    if (dontAskAgain && user) {
      localStorage.setItem(`branchview_tour_dismissed_${user.id}`, 'true');
    }
  };

  return (
    <TourContext.Provider
      value={{
        isTourActive,
        currentStep,
        steps: TOUR_STEPS,
        isWelcomeOpen,
        startTour,
        nextStep,
        prevStep,
        skipTour,
        completeTour,
        openWelcome,
        closeWelcome,
      }}
    >
      {children}
    </TourContext.Provider>
  );
};

export const useTour = () => {
  const context = useContext(TourContext);
  if (!context) {
    throw new Error('useTour must be used within a TourProvider');
  }
  return context;
};
