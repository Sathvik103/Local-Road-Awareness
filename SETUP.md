# Local Road Learning System - Project Setup

## Overview

This document describes the project setup for the Local Road Learning System, an interactive map-based educational platform for the Hyderabad corridor.

## Technology Stack

- **Framework**: React 19.2.5 with TypeScript
- **Build Tool**: Vite 8.0.10
- **Styling**: Tailwind CSS 4.2.4
- **CSS Processing**: PostCSS with Tailwind CSS PostCSS plugin
- **Linting**: ESLint with TypeScript support

## Project Structure

```
local-road-learning-system/
├── src/
│   ├── components/          # React components
│   ├── data/                # Data layer and datasets
│   ├── types/               # TypeScript type definitions
│   ├── utils/               # Utility functions
│   ├── assets/              # Static assets
│   ├── App.tsx              # Main App component
│   ├── App.css              # App-specific styles
│   ├── index.css            # Global styles with Tailwind directives
│   └── main.tsx             # Application entry point
├── public/                  # Static files
├── dist/                    # Build output (generated)
├── node_modules/            # Dependencies (generated)
├── index.html               # HTML entry point
├── package.json             # Project dependencies and scripts
├── tsconfig.json            # TypeScript configuration
├── vite.config.ts           # Vite configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── postcss.config.js        # PostCSS configuration
└── eslint.config.js         # ESLint configuration
```

## Directory Purposes

### `/src/components`
React components for the application:
- MapContainer: Mapbox GL JS wrapper
- InfoPanel: Right-side information panel
- SearchBar: Search functionality
- FloatingControls: Navigation controls
- LearningPrompt: Learning prompts
- And other UI components

### `/src/data`
Data layer and curated datasets:
- Road dataset (JSON)
- Landmark dataset (JSON)
- Data loading and validation functions

### `/src/types`
TypeScript type definitions:
- Road, Landmark, Junction types
- Application state types
- GeoJSON types
- Component prop types

### `/src/utils`
Utility functions:
- Dijkstra's algorithm implementation
- Graph construction
- Route computation
- Data validation helpers
- Map interaction utilities

## Development Setup

### Prerequisites
- Node.js 18+ and npm

### Installation

```bash
cd local-road-learning-system
npm install
```

### Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173/`

### Build for Production

```bash
npm run build
```

Output will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Linting

```bash
npm run lint
```

## Tailwind CSS Configuration

Tailwind CSS is configured with custom colors for the application:

- **Road Colors**: `road-primary`, `road-secondary`, `road-connector`
- **Highlight Colors**: `highlight-selected`, `highlight-connected`, `highlight-route`
- **Landmark Colors**: `landmark-transit`, `landmark-commercial`, `landmark-institutional`, `landmark-geographic`

These colors are defined in `tailwind.config.js` and can be used in Tailwind classes:

```tsx
<div className="bg-road-primary text-white">Primary Road</div>
```

## TypeScript Configuration

The project uses strict TypeScript settings:
- Target: ES2023
- Module: ESNext
- JSX: React JSX
- Strict null checks enabled
- No unused variables or parameters

## Build and Development Environment

### Vite Configuration
- React plugin enabled for JSX transformation
- Fast HMR (Hot Module Replacement) for development
- Optimized production builds

### PostCSS Configuration
- Tailwind CSS PostCSS plugin for CSS generation
- Autoprefixer for vendor prefixes (included in Tailwind)

## Next Steps

1. **Install Mapbox GL JS**: `npm install mapbox-gl @types/mapbox-gl`
2. **Create data files**: Add road and landmark JSON datasets to `src/data/`
3. **Implement components**: Start with MapContainer component
4. **Add validation**: Implement Zod schemas for data validation
5. **Build features**: Follow the implementation plan in tasks.md

## Troubleshooting

### Build Errors
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf dist`

### TypeScript Errors
- Ensure all imports have proper type definitions
- Check `tsconfig.json` for correct compiler options

### Tailwind CSS Not Working
- Verify `tailwind.config.js` content paths are correct
- Check that `@tailwind` directives are in `src/index.css`
- Rebuild the project: `npm run build`

## Performance Targets

- Application load time: < 2 seconds
- Map interaction response: < 100ms
- Search filtering: < 200ms
- Route computation: < 500ms

## Accessibility

The project is configured to support:
- WCAG AA color contrast standards
- Keyboard navigation
- Screen reader support
- Responsive design for all devices

## Resources

- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vite.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Mapbox GL JS Documentation](https://docs.mapbox.com/mapbox-gl-js/)
