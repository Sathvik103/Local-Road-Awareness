import { useCallback } from 'react';
import { useAppContext } from '../context';
import type { LearningPrompt, Road, Landmark } from '../types';

/**
 * Custom hook for learning prompt management
 * Provides functions to generate, display, and dismiss learning prompts
 */
export const useLearningPrompt = () => {
  const { learningPrompt, setLearningPrompt } = useAppContext();

  /**
   * Generate a learning prompt for a road
   */
  const generateRoadPrompt = useCallback(
    (road: Road): LearningPrompt => {
      return {
        id: `prompt_${road.id}`,
        elementId: road.id,
        elementType: 'road',
        title: road.name,
        message: road.learning_note,
        learnMore: `Learn more about ${road.name}`,
      };
    },
    []
  );

  /**
   * Generate a learning prompt for a landmark
   */
  const generateLandmarkPrompt = useCallback(
    (landmark: Landmark): LearningPrompt => {
      return {
        id: `prompt_${landmark.id}`,
        elementId: landmark.id,
        elementType: 'landmark',
        title: landmark.name,
        message: landmark.description,
        learnMore: `Learn more about ${landmark.name}`,
      };
    },
    []
  );

  /**
   * Display a learning prompt
   */
  const displayPrompt = useCallback(
    (prompt: LearningPrompt) => {
      setLearningPrompt(prompt);
    },
    [setLearningPrompt]
  );

  /**
   * Display a road prompt
   */
  const displayRoadPrompt = useCallback(
    (road: Road) => {
      const prompt = generateRoadPrompt(road);
      displayPrompt(prompt);
    },
    [generateRoadPrompt, displayPrompt]
  );

  /**
   * Display a landmark prompt
   */
  const displayLandmarkPrompt = useCallback(
    (landmark: Landmark) => {
      const prompt = generateLandmarkPrompt(landmark);
      displayPrompt(prompt);
    },
    [generateLandmarkPrompt, displayPrompt]
  );

  /**
   * Dismiss the current prompt
   */
  const dismissPrompt = useCallback(() => {
    setLearningPrompt(null);
  }, [setLearningPrompt]);

  /**
   * Check if a prompt is currently displayed
   */
  const hasPrompt = useCallback(() => {
    return learningPrompt !== null;
  }, [learningPrompt]);

  /**
   * Get the current prompt
   */
  const getPrompt = useCallback(() => {
    return learningPrompt;
  }, [learningPrompt]);

  return {
    generateRoadPrompt,
    generateLandmarkPrompt,
    displayPrompt,
    displayRoadPrompt,
    displayLandmarkPrompt,
    dismissPrompt,
    hasPrompt,
    getPrompt,
    learningPrompt,
  };
};
