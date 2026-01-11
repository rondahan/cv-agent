# CV Agent

An AI-powered CV generation system built with Mastra agents and a modern React frontend. This application helps users create professional CVs tailored to specific job descriptions through conversational AI interaction.

## 🚀 Features

- **Conversational AI Interface**: Chat with the Master Agent to build profiles and generate CVs
- **Profile Management**: Comprehensive profile editing (summary, skills, experience, projects)
- **CV Generation**: Create tailored CVs based on job descriptions
- **Multiple Formats**: Export CVs in PDF, DOCX, or Markdown formats
- **CV History**: View, download, and manage previously generated CVs
- **Modern UI**: Beautiful, responsive React interface with Tailwind CSS

## 📁 Project Structure

```
cv-agent/
├── cv-builder/          # Backend: Mastra agents and workflows
│   └── src/
│       └── mastra/
│           ├── agents/      # AI agents (master, CV writer, JD analyzer, etc.)
│           ├── workflows/   # CV generation workflows
│           ├── tools/       # Agent tools (memory, export, profile fit)
│           ├── prompts/     # Agent prompts
│           └── memory/      # User profile memory
│
└── web/                 # Frontend: Next.js React application
    ├── app/             # Next.js App Router pages
    ├── components/      # React components
    ├── hooks/           # Custom React hooks
    ├── contexts/        # React Context providers
    ├── types/           # TypeScript definitions
    └── lib/             # Utility functions
```

## 🛠️ Tech Stack

### Backend
- **Mastra**: AI agent framework
- **TypeScript**: Type-safe development
- **Node.js**: Runtime environment

### Frontend
- **Next.js 16**: React framework with App Router
- **React 19**: Modern React with hooks
- **TypeScript**: Full type safety
- **Tailwind CSS v4**: Utility-first styling
- **React Markdown**: Markdown rendering

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Git

### Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/rondahan/cv-agent.git
   cd cv-agent
   ```

2. **Install backend dependencies**:
   ```bash
   cd cv-builder
   npm install
   ```

3. **Install frontend dependencies**:
   ```bash
   cd ../web
   npm install
   ```

4. **Set up environment variables** (optional):
   ```bash
   # In web directory
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

## 🚀 Running the Application

### Development Mode

1. **Start the frontend** (from `web/` directory):
   ```bash
   npm run dev
   ```

2. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

### Production Build

```bash
# Frontend
cd web
npm run build
npm start
```

## 📖 Usage

1. **Chat with the Agent**: Use the chat interface to interact with the Master Agent
2. **Build Your Profile**: Add your professional summary, skills, experience, and projects
3. **Generate CV**: Enter a job description and generate a tailored CV
4. **Manage CVs**: View, download, or delete previously generated CVs

## 🏗️ Architecture

### Backend (Mastra)
- **Master Agent**: Orchestrates all interactions and coordinates other agents
- **CV Strategy Agent**: Analyzes job descriptions and determines CV strategy
- **CV Writer Agent**: Generates CV content
- **JD Analyzer Agent**: Analyzes job descriptions
- **User Ingestion Agent**: Collects and manages user profile data

### Frontend
- **React Context API**: Global state management
- **Custom Hooks**: API integration abstraction
- **Component-based**: Modular, reusable UI components
- **Responsive Design**: Mobile-first approach

## 📝 API Endpoints

- `POST /api/agent` - Chat with Master Agent
- `GET /api/profile` - Get user profile
- `POST /api/profile` - Update user profile
- `POST /api/cv/generate` - Generate CV
- `GET /api/cv/previous` - Get previous CVs
- `DELETE /api/cv/previous` - Delete a CV

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is part of the CV Agent system.

## 🔗 Links

- **Repository**: [https://github.com/rondahan/cv-agent](https://github.com/rondahan/cv-agent)
- **Frontend README**: See `web/README.md` for detailed frontend documentation

## 👤 Author

**rondahan**

---

Made with ❤️ using Mastra and Next.js

