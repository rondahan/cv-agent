import Navigation from '@/components/Navigation';
import ProfileSummary from '@/components/ProfileSummary';

export default function ProfilePage() {
  return (
    <div className="min-h-screen relative z-10 w-full">
      <Navigation />
      <main className="w-full h-[calc(100vh-4rem)] flex flex-col px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Profile Management
          </h1>
          <p className="text-gray-400 text-lg">
            Manage your professional profile information
          </p>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
            <ProfileSummary />
          </div>
        </div>
      </main>
    </div>
  );
}

