# State Management Guide

## Overview

The Local Road Learning System uses React Context for global state management with custom hooks for specific concerns. This guide explains how to use the state management system.

## Quick Start

### 1. Access Global State

```typescript
import { useAppContext } from './context';

function MyComponent() {
  const { selectedElement, selectElement } = useAppContext();
  
  return (
    <div>
      {selectedElement.id && <p>Selected: {selectedElement.id}</p>}
    </div>
  );
}
```

### 2. Use Custom Hooks

```typescript
import { useMapInteractions, useRouteManagement } from './hooks';

function MapComponent() {
  const { handleRoadClick, handleLandmarkClick } = useMapInteractions();
  const { hasRoute, clearRoute } = useRouteManagement();
  
  return (
    <div>
      {/* Use handlers and state */}
    </div>
  );
}
```

## State Structure

### Selected Element State
```typescript
interface SelectedElement {
  type: 'road' | 'landmark' | 'junction' | null;
  id: string | null;
  data: Road | Landmark | Junction | null;
}
```

**Usage:**
```typescript
const { selectedElement, selectElement, deselectElement } = useAppContext();

// Select an element
selectElement({
  type: 'road',
  id: 'road_001',
  data: roadObject
});

// Deselect
deselectElement();
```

### Route State
```typescript
interface RouteState {
  status: 'AWAITING_START_POINT' | 'START_POINT_SELECTED' | 'COMPUTING_ROUTE' | 'ROUTE_FOUND' | 'ROUTE_FAILED';
  startPoint: SelectedElement | null;
  endPoint: SelectedElement | null;
  route: { path: string[]; roadSequence: Road[]; directions: Direction[]; distance: number } | null;
  error: string | null;
}
```

**Usage:**
```typescript
const { routeState, setRouteStartPoint, setRouteEndPoint, clearRoute } = useAppContext();

// Set start point
setRouteStartPoint(selectedElement);

// Set end point (triggers route computation)
setRouteEndPoint(selectedElement);

// Clear route
clearRoute();
```

### Tour State
```typescript
interface TourState {
  active: boolean;
  currentStep: number;
  sequence: TourStep[];
  completed: boolean;
}
```

**Usage:**
```typescript
const { tourState, startTour, nextTourStep, exitTour } = useAppContext();

// Start tour
startTour(tourSequence);

// Next step
nextTourStep();

// Exit tour
exitTour();
```

### Learning Prompt State
```typescript
interface LearningPrompt {
  id: string;
  elementId: string;
  elementType: 'road' | 'landmark';
  title: string;
  message: string;
  learnMore?: string;
  interactionCheck?: { question: string; options: string[]; correctAnswer: number };
  isTourStep?: boolean;
  stepNumber?: number;
  totalSteps?: number;
}
```

**Usage:**
```typescript
const { learningPrompt, setLearningPrompt } = useAppContext();

// Display prompt
setLearningPrompt(promptObject);

// Dismiss prompt
setLearningPrompt(null);
```

### Map View State
```typescript
interface MapViewState {
  center: [number, number];
  zoom: number;
  bounds: [[number, number], [number, number]];
  hoveredElement: SelectedElement | null;
}
```

**Usage:**
```typescript
const { mapViewState, setMapCenter, setMapZoom, setMapBounds } = useAppContext();

// Update center
setMapCenter([78.3915, 17.3850]);

// Update zoom
setMapZoom(14);

// Update bounds
setMapBounds([[78.3, 17.3], [78.5, 17.5]]);
```

## Custom Hooks Reference

### useMapInteractions

Handles map element clicks and interactions.

```typescript
const {
  handleRoadClick,      // (road: Road) => void
  handleLandmarkClick,  // (landmark: Landmark) => void
  handleJunctionClick,  // (junction: Junction) => void
  handleMapClick        // () => void
} = useMapInteractions();
```

**Example:**
```typescript
map.on('click', 'roads-layer', (e) => {
  const road = e.features[0].properties;
  handleRoadClick(road);
});
```

### useRouteManagement

Manages route computation and visualization.

```typescript
const {
  computeRoute,      // (startId: string, endId: string, roads: Road[]) => Promise<route | null>
  setRoute,          // (route: RouteState['route']) => void
  clearRoute,        // () => void
  getRouteStatus,    // () => RouteState['status']
  isComputingRoute,  // () => boolean
  hasRoute,          // () => boolean
  getRouteError,     // () => string | null
  routeState         // RouteState
} = useRouteManagement();
```

**Example:**
```typescript
if (routeState.status === 'START_POINT_SELECTED') {
  const route = await computeRoute(startId, endId, roads);
  if (route) {
    setRoute(route);
  }
}
```

### useTourManagement

Manages guided tour progression.

```typescript
const {
  startTour,         // (sequence: TourStep[]) => void
  nextTourStep,      // () => void
  exitTour,          // () => void
  isTourActive,      // () => boolean
  getCurrentStep,    // () => TourStep | null
  getTourProgress,   // () => { current: number; total: number; percentage: number }
  isTourCompleted,   // () => boolean
  tourState          // TourState
} = useTourManagement();
```

**Example:**
```typescript
if (isTourActive()) {
  const step = getCurrentStep();
  const progress = getTourProgress();
  console.log(`Step ${progress.current} of ${progress.total}`);
}
```

### useLearningPrompt

Manages learning prompts.

```typescript
const {
  generateRoadPrompt,      // (road: Road) => LearningPrompt
  generateLandmarkPrompt,  // (landmark: Landmark) => LearningPrompt
  displayPrompt,           // (prompt: LearningPrompt) => void
  displayRoadPrompt,       // (road: Road) => void
  displayLandmarkPrompt,   // (landmark: Landmark) => void
  dismissPrompt,           // () => void
  hasPrompt,               // () => boolean
  getPrompt,               // () => LearningPrompt | null
  learningPrompt           // LearningPrompt | null
} = useLearningPrompt();
```

**Example:**
```typescript
const handleRoadSelection = (road: Road) => {
  selectElement({ type: 'road', id: road.id, data: road });
  displayRoadPrompt(road);
};
```

### useMapView

Manages map view state.

```typescript
const {
  updateMapCenter,   // (center: [number, number]) => void
  updateMapZoom,     // (zoom: number) => void
  zoomIn,            // () => void
  zoomOut,           // () => void
  updateMapBounds,   // (bounds: [[number, number], [number, number]]) => void
  resetMapView,      // () => void
  setHovered,        // (element: SelectedElement | null) => void
  getMapCenter,      // () => [number, number]
  getMapZoom,        // () => number
  getMapBounds,      // () => [[number, number], [number, number]]
  getHoveredElement, // () => SelectedElement | null
  mapViewState       // MapViewState
} = useMapView();
```

**Example:**
```typescript
const handleZoomIn = () => {
  zoomIn();
};

const handleResetView = () => {
  resetMapView();
};
```

## Common Patterns

### Pattern 1: Handle Element Selection with Prompt

```typescript
function handleElementClick(element: SelectedElement) {
  const { selectElement } = useAppContext();
  const { displayPrompt } = useLearningPrompt();
  
  selectElement(element);
  
  if (element.type === 'road') {
    displayRoadPrompt(element.data as Road);
  } else if (element.type === 'landmark') {
    displayLandmarkPrompt(element.data as Landmark);
  }
}
```

### Pattern 2: Route Selection Workflow

```typescript
function handleMapClick(element: SelectedElement) {
  const { routeState, setRouteStartPoint, setRouteEndPoint } = useAppContext();
  
  if (routeState.status === 'AWAITING_START_POINT') {
    setRouteStartPoint(element);
  } else if (routeState.status === 'START_POINT_SELECTED') {
    setRouteEndPoint(element);
    // Route computation will be triggered automatically
  }
}
```

### Pattern 3: Tour Progression

```typescript
function TourComponent() {
  const { isTourActive, getCurrentStep, nextTourStep, exitTour } = useTourManagement();
  const { selectElement } = useAppContext();
  
  useEffect(() => {
    if (isTourActive()) {
      const step = getCurrentStep();
      if (step) {
        // Select the element for this step
        selectElement({
          type: step.elementType,
          id: step.elementId,
          data: null // Will be populated by map
        });
      }
    }
  }, [isTourActive()]);
  
  return (
    <div>
      <button onClick={nextTourStep}>Next</button>
      <button onClick={exitTour}>Exit</button>
    </div>
  );
}
```

### Pattern 4: Map View Control

```typescript
function FloatingControls() {
  const { zoomIn, zoomOut, resetMapView } = useMapView();
  
  return (
    <div className="floating-controls">
      <button onClick={zoomIn}>+</button>
      <button onClick={zoomOut}>-</button>
      <button onClick={resetMapView}>Reset</button>
    </div>
  );
}
```

## Best Practices

1. **Use Specific Hooks**: Use specific hooks (useMapInteractions, useRouteManagement) instead of useAppContext when possible for better code organization.

2. **Memoize Callbacks**: All hook functions are already memoized with useCallback, so they're safe to use in dependency arrays.

3. **Type Safety**: Always use TypeScript types for state objects to catch errors at compile time.

4. **Avoid Prop Drilling**: Use hooks instead of passing state through props to avoid prop drilling.

5. **Separate Concerns**: Use different hooks for different concerns (map interactions, routing, tours, etc.).

6. **Performance**: Hooks only trigger re-renders when their specific state changes, not when other state changes.

## Debugging

### Enable Redux DevTools (Future Enhancement)

For now, you can log state changes:

```typescript
const { selectedElement } = useAppContext();

useEffect(() => {
  console.log('Selected element changed:', selectedElement);
}, [selectedElement]);
```

### Check State in Browser Console

```typescript
// In any component
const context = useAppContext();
console.log('App Context:', context);
```

## Migration Guide

If you're updating existing components to use the new state management:

1. Replace local state with context state
2. Replace prop drilling with hooks
3. Update event handlers to use hook functions
4. Test thoroughly to ensure behavior is preserved

## Troubleshooting

### Error: "useAppContext must be used within an AppProvider"

**Solution**: Ensure the component is wrapped with AppProvider in main.tsx.

### State Not Updating

**Solution**: Check that you're using the correct setter function from the hook.

### Performance Issues

**Solution**: Use React DevTools Profiler to identify unnecessary re-renders. Consider splitting context if needed.

## Future Enhancements

- Redux DevTools integration for better debugging
- Persist state to localStorage
- Undo/redo functionality
- State snapshots for testing
