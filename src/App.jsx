import { useState, useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppShell from './components/AppShell';
import StyleCaptureButton from './components/StyleCaptureButton';
import StylePreviewCard from './components/StylePreviewCard';
import PresetList from './components/PresetList';
import NotificationBanner from './components/NotificationBanner';
import SubscriptionUpgrade from './components/SubscriptionUpgrade';
import { useStore } from './store/useStore';
import { Palette, Sparkles, Target, Users, Crown } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('extractor');
  const { extractedStyles, subscriptionTier, removeExtractedStyle } = useStore();

  // Initialize demo data
  useEffect(() => {
    const { addExtractedStyle, addPreset, setUser } = useStore.getState();
    
    // Demo user
    setUser({
      id: 1,
      email: 'demo@styleweaver.com',
      name: 'Demo User'
    });

    // Demo extracted styles
    if (extractedStyles.length === 0) {
      addExtractedStyle({
        fontFamily: '"Inter", sans-serif',
        fontSize: '24px',
        fontWeight: '600',
        fontStyle: 'normal',
        color: 'rgb(255, 255, 255)',
        lineHeight: '1.2',
        letterSpacing: '0px',
        textAlign: 'left',
        textDecoration: 'none',
        textTransform: 'none',
        sourceUrl: 'https://example.com',
        capturedAt: new Date().toISOString(),
      });

      addExtractedStyle({
        fontFamily: '"SF Pro Display", system-ui',
        fontSize: '16px',
        fontWeight: '400',
        fontStyle: 'normal',
        color: 'rgb(156, 163, 175)',
        lineHeight: '1.5',
        letterSpacing: '0px',
        textAlign: 'left',
        textDecoration: 'none',
        textTransform: 'none',
        sourceUrl: 'https://apple.com',
        capturedAt: new Date().toISOString(),
      });
    }
  }, []);

  const tabs = [
    { id: 'extractor', name: 'Style Extractor', icon: Target },
    { id: 'presets', name: 'My Presets', icon: Palette },
    { id: 'team', name: 'Team Library', icon: Users },
    { id: 'upgrade', name: 'Upgrade', icon: Crown },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'extractor':
        return (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Hero Section */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center space-x-2 bg-primary/20 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                <span>Instantly capture and apply web styles</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Style Extraction Made Simple
              </h1>
              
              <p className="text-lg md:text-xl text-accent max-w-2xl mx-auto mb-8">
                Capture typography styles from any webpage and apply them to your designs. 
                Save time and ensure visual consistency across your projects.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                <StyleCaptureButton />
                <button 
                  onClick={() => setActiveTab('upgrade')}
                  className="btn-secondary"
                >
                  See Plans
                </button>
              </div>
            </div>

            {/* Usage Limit Notification */}
            {subscriptionTier === 'free' && (
              <NotificationBanner
                variant="warning"
                message={`You've used ${extractedStyles.length}/5 free extractions this month.`}
                action={
                  <button 
                    onClick={() => setActiveTab('upgrade')}
                    className="btn-primary text-xs"
                  >
                    Upgrade for unlimited extractions
                  </button>
                }
              />
            )}

            {/* How it works */}
            <div className="mb-12">
              <h2 className="text-2xl font-semibold text-center mb-8">How it works</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/20 text-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="font-bold">1</span>
                  </div>
                  <h3 className="font-semibold mb-2">Capture</h3>
                  <p className="text-accent text-sm">Click "Capture Style" and select any text element on this page</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/20 text-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="font-bold">2</span>
                  </div>
                  <h3 className="font-semibold mb-2">Preview</h3>
                  <p className="text-accent text-sm">Review the extracted typography properties and export options</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/20 text-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="font-bold">3</span>
                  </div>
                  <h3 className="font-semibold mb-2">Apply</h3>
                  <p className="text-accent text-sm">Copy CSS or Tailwind classes, or save as a preset for later use</p>
                </div>
              </div>
            </div>

            {/* Recent Extractions */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Recent Extractions</h2>
                <span className="text-sm text-accent">
                  {extractedStyles.length} style{extractedStyles.length !== 1 ? 's' : ''} captured
                </span>
              </div>

              {extractedStyles.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {extractedStyles.slice(0, 4).map((style) => (
                    <StylePreviewCard
                      key={style.id}
                      style={style}
                      onDelete={() => removeExtractedStyle(style.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="card text-center py-12">
                  <Target className="w-12 h-12 text-accent mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No styles captured yet</h3>
                  <p className="text-accent mb-4">
                    Click "Capture Style" above and then click on any text element to get started
                  </p>
                  <StyleCaptureButton />
                </div>
              )}
            </div>

            {/* Demo text for capturing */}
            <div className="mt-12 space-y-6">
              <h2 className="text-2xl font-semibold text-center">Try capturing styles from these examples</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card">
                  <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Georgia, serif' }}>
                    This is a serif heading
                  </h3>
                  <p className="text-accent" style={{ fontFamily: 'Georgia, serif', fontSize: '14px' }}>
                    Elegant serif typography for traditional designs
                  </p>
                </div>
                <div className="card">
                  <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: 'Monaco, monospace', color: '#10b981' }}>
                    // Code-style heading
                  </h3>
                  <p style={{ fontFamily: 'Monaco, monospace', fontSize: '12px', color: '#6b7280' }}>
                    Perfect for technical documentation
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'presets':
        return (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <PresetList variant="default" />
          </div>
        );

      case 'team':
        return (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <PresetList variant="team" />
          </div>
        );

      case 'upgrade':
        return <SubscriptionUpgrade />;

      default:
        return null;
    }
  };

  return (
    <Router>
      <AppShell>
        {/* Tab Navigation */}
        <div className="border-b border-border mb-6">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-8 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-accent hover:text-text hover:border-border'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {renderContent()}

        {/* Toast notifications */}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'hsl(230, 15%, 15%)',
              color: 'hsl(230, 15%, 85%)',
              border: '1px solid hsl(230, 15%, 25%)',
            },
          }}
        />
      </AppShell>
    </Router>
  );
}

export default App;