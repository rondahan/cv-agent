import Navigation from '@/components/Navigation';
import ConversationPanel from '@/components/ConversationPanel';

export default function Home() {
  return (
    <div className="min-h-screen relative z-10 w-full">
      <Navigation />
      <main className="w-full h-[calc(100vh-4rem)] flex flex-col">
        <div className="px-4 sm:px-6 lg:px-8 pt-6 pb-4">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Welcome to CV Agent
          </h1>
          <p className="text-gray-400 text-lg">
            Your AI-powered assistant for building professional CVs
          </p>
        </div>
        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-6">
          <ConversationPanel />
        </div>
      </main>
    </div>
  );
}
