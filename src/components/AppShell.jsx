import { useState } from 'react';
import { Menu, X, Palette, Settings, Users, Crown } from 'lucide-react';
// Temporarily disabled for CI build
// import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useStore } from '../store/useStore';

export default function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { subscriptionTier, currentTeam } = useStore();

  const navigation = [
    { name: 'Style Extractor', href: '#extractor', icon: Palette },
    { name: 'My Presets', href: '#presets', icon: Settings },
    { name: 'Team Library', href: '#team', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-bg">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-bg/80" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 w-64 bg-surface border-r border-border">
          <div className="flex items-center justify-between h-16 px-4">
            <h1 className="text-xl font-bold">Style Weaver</h1>
            <button onClick={() => setSidebarOpen(false)}>
              <X className="w-6 h-6" />
            </button>
          </div>
          <nav className="px-4 space-y-2">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="flex items-center space-x-3 px-3 py-2 text-sm rounded-md hover:bg-primary transition-colors"
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-surface border-r border-border">
          <div className="flex items-center h-16 px-4">
            <div className="flex items-center space-x-2">
              <Palette className="w-8 h-8 text-accent" />
              <h1 className="text-xl font-bold">Style Weaver</h1>
            </div>
          </div>
          
          <nav className="flex-1 px-4 space-y-2">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="flex items-center space-x-3 px-3 py-2 text-sm rounded-md hover:bg-primary transition-colors"
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </a>
            ))}
          </nav>

          <div className="p-4 border-t border-border">
            <div className="flex items-center space-x-2 text-sm">
              <Crown className="w-4 h-4" />
              <span className="capitalize">{subscriptionTier} Plan</span>
            </div>
            {currentTeam && (
              <div className="mt-2 text-xs text-accent">
                Team: {currentTeam.name}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Header */}
        <header className="bg-surface border-b border-border">
          <div className="flex items-center justify-between h-16 px-4 lg:px-6">
            <button
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            
            <div className="flex-1" />
            
            {/* Temporarily disabled for CI build */}
            {/* <ConnectButton /> */}
            <div className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">
              Connect Wallet (Coming Soon)
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
