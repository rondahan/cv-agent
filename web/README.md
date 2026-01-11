# CV Agent - Frontend

A modern, responsive React + TypeScript web application for interacting with the CV Agent AI system. This frontend provides a clean, intuitive interface for managing profiles, generating CVs, and conversing with the AI agent.

## Features

- **Conversational Interface**: Chat with the Master Agent to build profiles and generate CVs
- **Profile Management**: View and edit professional summaries, skills, experience, and projects
- **CV Generation**: Create tailored CVs based on job descriptions with multiple format support (PDF, DOCX, Markdown)
- **CV History**: View, download, and manage previously generated CVs
- **Modern UI**: Built with Tailwind CSS for a sleek, responsive design
- **Type-Safe**: Full TypeScript support with comprehensive type definitions

## Tech Stack

- **React 19** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Next.js 16** - React framework with App Router
- **Tailwind CSS v4** - Utility-first CSS framework
- **React Markdown** - Markdown rendering for CV display
- **Lucide React** - Icon library

## Why Tailwind CSS?

Tailwind CSS was chosen for this project for several key reasons:

1. **Rapid Development**: Utility classes enable fast UI development without writing custom CSS
2. **Consistency**: Predefined design tokens ensure visual consistency across components
3. **Responsive Design**: Built-in responsive utilities make mobile-first design straightforward
4. **Small Bundle Size**: Only used utilities are included in the final bundle (with proper configuration)
5. **Maintainability**: Styles are co-located with components, making it easier to understand and modify
6. **Modern Features**: Tailwind v4 includes CSS-based configuration, improved performance, and better developer experience
7. **Design System**: Easy to create and maintain a consistent design system with custom colors and spacing

## Project Structure

```
web/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes (proxies to backend)
│   ├── cv/                # CV generation pages
│   ├── profile/           # Profile management page
│   └── page.tsx           # Home/chat page
├── components/             # React components
│   ├── ui/                # Reusable UI components
│   ├── ConversationPanel.tsx
│   ├── ProfileSummary.tsx
│   ├── JobDescriptionInput.tsx
│   ├── CVOutput.tsx
│   └── PreviousCVsList.tsx
├── contexts/              # React Context providers
│   └── AppContext.tsx     # Global app state
├── hooks/                 # Custom React hooks
│   ├── useMasterAgent.ts  # Agent API integration
│   ├── useProfile.ts      # Profile API integration
│   └── useCV.ts           # CV generation API integration
├── types/                 # TypeScript type definitions
│   └── index.ts
└── lib/                   # Utility functions
    └── utils.ts
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- The CV Agent backend system running (cv-builder)

### Installation

1. **Navigate to the web directory**:
   ```bash
   cd web
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables** (optional):
   ```bash
   cp .env.example .env.local
   # Edit .env.local if needed
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

### Building for Production

```bash
npm run build
npm start
```

## Frontend-Backend Integration

The frontend integrates with the backend through Next.js API routes that act as proxies to the Mastra agent system:

### API Endpoints

1. **`POST /api/agent`** - Send messages to the Master Agent
   - Request: `{ message: string }`
   - Response: `{ text: string, success: boolean }`

2. **`GET /api/profile`** - Fetch user profile
   - Response: `{ profile: UserProfile, success: boolean }`

3. **`POST /api/profile`** - Update user profile
   - Request: `{ action: string, data: any }`
   - Response: `{ success: boolean }`

4. **`POST /api/cv/generate`** - Generate a CV
   - Request: `{ jobDescription: string, preferredFormat: string }`
   - Response: `{ cvText: string, success: boolean }`

5. **`GET /api/cv/previous`** - Get previous CVs
   - Response: `{ cvs: PreviousCV[], success: boolean }`

6. **`DELETE /api/cv/previous`** - Delete a previous CV
   - Request: `{ index: number }`
   - Response: `{ success: boolean }`

### State Management

The application uses React Context API for global state management:

- **AppContext**: Manages conversation history, profile data, CV generation state, and UI state (loading, errors, success messages)
- **Custom Hooks**: Abstract API calls and provide clean interfaces for components
  - `useMasterAgent()` - Chat functionality
  - `useProfile()` - Profile management
  - `useCV()` - CV generation and history

### Data Flow

1. User interacts with UI component
2. Component calls custom hook (e.g., `useMasterAgent().sendMessage()`)
3. Hook makes API call via `fetch()` to Next.js API route
4. API route proxies to backend Mastra system
5. Response flows back through hook to Context
6. Component re-renders with updated state

## Component Overview

### ConversationPanel
Chat interface for interacting with the Master Agent. Displays message history and provides input for new messages.

### ProfileSummary
Comprehensive profile management interface. Supports editing:
- Professional summary
- Skills (add/remove)
- Work experience (add entries)
- Projects (add entries)

### JobDescriptionInput
Input component for job descriptions with:
- Large textarea for manual entry
- Drag-and-drop file upload support (.txt files)
- Character count display

### CVOutput
Displays generated CV with:
- Markdown rendering for formatted display
- Download buttons for multiple formats (PDF, DOCX, Markdown)
- Job description preview

### PreviousCVsList
Manages CV history with:
- List view of all previous CVs
- View, download, and delete actions
- Date and format information

## Styling

The application uses Tailwind CSS v4 with a custom dark theme:

- **Background**: Dark gradient (`#0f0f23` → `#1a1a2e` → `#16213e`)
- **Primary Colors**: Indigo/Purple gradients
- **Cards**: Semi-transparent with backdrop blur
- **Responsive**: Mobile-first design with breakpoints

Custom CSS variables are defined in `globals.css` for consistent theming.

## Development

### Adding New Components

1. Create component file in `components/`
2. Use TypeScript interfaces from `types/index.ts`
3. Import and use custom hooks for API integration
4. Style with Tailwind utility classes
5. Follow existing component patterns

### Adding New API Endpoints

1. Create route file in `app/api/`
2. Import backend functions from `cv-builder`
3. Handle errors and return consistent JSON responses
4. Update TypeScript types if needed

## Troubleshooting

### API Connection Issues

- Ensure the backend (`cv-builder`) is properly set up
- Check that API routes can import from `cv-builder/src/mastra`
- Verify environment variables if using custom API URLs

### Build Errors

- Run `npm install` to ensure all dependencies are installed
- Check TypeScript errors with `npm run lint`
- Verify Next.js version compatibility

### Styling Issues

- Ensure Tailwind CSS is properly configured in `postcss.config.mjs`
- Check that `globals.css` imports Tailwind
- Verify custom CSS variables are defined

## License

Part of the CV Agent project.
