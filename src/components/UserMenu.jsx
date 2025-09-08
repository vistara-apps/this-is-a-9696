import { useState, useRef, useEffect } from 'react';
import { User, Settings, LogOut, Crown, Users, ChevronDown } from 'lucide-react';
import { useStore } from '../store/useStore';
import { auth } from '../lib/supabase';
import { stripe, getPlanById } from '../lib/stripe';
import toast from 'react-hot-toast';

export default function UserMenu({ variant = 'default' }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const { user, subscriptionTier, setUser, setSubscriptionTier } = useStore();

  const currentPlan = getPlanById(subscriptionTier);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      const { error } = await auth.signOut();
      if (error) throw error;
      
      setUser(null);
      setSubscriptionTier('free');
      toast.success('Signed out successfully');
      setIsOpen(false);
    } catch (error) {
      toast.error('Error signing out: ' + error.message);
    }
  };

  const handleManageSubscription = async () => {
    try {
      if (user?.stripeCustomerId) {
        await stripe.createPortalSession(user.stripeCustomerId);
      } else {
        toast.error('No subscription found');
      }
    } catch (error) {
      toast.error('Error opening subscription management: ' + error.message);
    }
    setIsOpen(false);
  };

  if (!user) {
    return (
      <div className="flex items-center space-x-2">
        <button className="btn-secondary text-sm">
          Sign In
        </button>
        <button className="btn-primary text-sm">
          Sign Up
        </button>
      </div>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 p-2 rounded-lg hover:bg-surface transition-colors"
      >
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
          <User className="w-4 h-4 text-white" />
        </div>
        <div className="hidden sm:block text-left">
          <div className="text-sm font-medium text-text">
            {user.email?.split('@')[0] || 'User'}
          </div>
          <div className="text-xs text-accent flex items-center space-x-1">
            <Crown className="w-3 h-3" />
            <span>{currentPlan.name}</span>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 text-accent transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-surface border border-border rounded-lg shadow-dropdown z-50 animate-fade-in">
          <div className="p-4 border-b border-border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-medium text-text">{user.email}</div>
                <div className="text-sm text-accent flex items-center space-x-1">
                  <Crown className="w-3 h-3" />
                  <span>{currentPlan.name} Plan</span>
                  {subscriptionTier !== 'free' && (
                    <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">
                      Active
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="py-2">
            <button
              onClick={() => {
                setIsOpen(false);
                // Navigate to settings
              }}
              className="w-full px-4 py-2 text-left hover:bg-bg transition-colors flex items-center space-x-3"
            >
              <Settings className="w-4 h-4 text-accent" />
              <span className="text-sm">Settings</span>
            </button>

            {subscriptionTier === 'team' && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  // Navigate to team management
                }}
                className="w-full px-4 py-2 text-left hover:bg-bg transition-colors flex items-center space-x-3"
              >
                <Users className="w-4 h-4 text-accent" />
                <span className="text-sm">Team Management</span>
              </button>
            )}

            <button
              onClick={handleManageSubscription}
              className="w-full px-4 py-2 text-left hover:bg-bg transition-colors flex items-center space-x-3"
            >
              <Crown className="w-4 h-4 text-accent" />
              <span className="text-sm">
                {subscriptionTier === 'free' ? 'Upgrade Plan' : 'Manage Subscription'}
              </span>
            </button>
          </div>

          <div className="border-t border-border py-2">
            <button
              onClick={handleSignOut}
              className="w-full px-4 py-2 text-left hover:bg-bg transition-colors flex items-center space-x-3 text-red-400 hover:text-red-300"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
