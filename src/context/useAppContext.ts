import { useContext } from 'react';
import { AppContext, type AppContextType } from './appContextDef';

/**
 * useAppContext
 *
 * Provides access to the global AppContext.
 * Must be used inside an AppProvider.
 */
export function useAppContext(): AppContextType {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
