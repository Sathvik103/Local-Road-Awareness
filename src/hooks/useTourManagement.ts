import { useCallback } from 'react';
import { useAppContext } from '../context';
import type { TourState } from '../types';

/**
 * Custom hook for guided tour management
 * Provides functions to start, progress, and exit tours
 */
export const useTourManagement = () => {
  const { tourState, startTour: startTourState, nextTourStep: nextTourStepState, exitTour: exitTourState } =
    useAppContext();

  /**
   * Start a new guided tour
   */
  const startTour = useCallback(
    (sequence: TourState['sequence']) => {
      startTourState(sequence);
    },
    [startTourState]
  );

  /**
   * Move to the next step in the tour
   */
  const nextTourStep = useCallback(() => {
    nextTourStepState();
  }, [nextTourStepState]);

  /**
   * Exit the current tour
   */
  const exitTour = useCallback(() => {
    exitTourState();
  }, [exitTourState]);

  /**
   * Check if tour is currently active
   */
  const isTourActive = useCallback(() => {
    return tourState.active;
  }, [tourState.active]);

  /**
   * Get current tour step
   */
  const getCurrentStep = useCallback(() => {
    if (tourState.sequence.length === 0) return null;
    return tourState.sequence[tourState.currentStep];
  }, [tourState.sequence, tourState.currentStep]);

  /**
   * Get tour progress (current step / total steps)
   */
  const getTourProgress = useCallback(() => {
    return {
      current: tourState.currentStep + 1,
      total: tourState.sequence.length,
      percentage: tourState.sequence.length > 0 ? ((tourState.currentStep + 1) / tourState.sequence.length) * 100 : 0,
    };
  }, [tourState.currentStep, tourState.sequence.length]);

  /**
   * Check if tour is completed
   */
  const isTourCompleted = useCallback(() => {
    return tourState.completed;
  }, [tourState.completed]);

  return {
    startTour,
    nextTourStep,
    exitTour,
    isTourActive,
    getCurrentStep,
    getTourProgress,
    isTourCompleted,
    tourState,
  };
};
