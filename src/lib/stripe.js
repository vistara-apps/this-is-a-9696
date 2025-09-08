import { loadStripe } from '@stripe/stripe-js';

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_key';
const stripePromise = loadStripe(stripePublishableKey);

// Subscription plans configuration
export const SUBSCRIPTION_PLANS = {
  FREE: {
    id: 'free',
    name: 'Free',
    price: 0,
    priceId: null,
    features: [
      '5 style extractions per month',
      'Basic CSS/Tailwind export',
      'Personal presets library'
    ],
    limits: {
      extractionsPerMonth: 5,
      presets: 10
    }
  },
  PRO: {
    id: 'pro',
    name: 'Pro',
    price: 5,
    priceId: import.meta.env.VITE_STRIPE_PRO_PRICE_ID || 'price_pro_monthly',
    features: [
      'Unlimited style extractions',
      'Advanced export formats',
      'Figma plugin access',
      'Priority support',
      'Custom presets organization'
    ],
    limits: {
      extractionsPerMonth: -1, // unlimited
      presets: -1 // unlimited
    }
  },
  TEAM: {
    id: 'team',
    name: 'Team',
    price: 20,
    priceId: import.meta.env.VITE_STRIPE_TEAM_PRICE_ID || 'price_team_monthly',
    features: [
      'Everything in Pro',
      'Team collaboration',
      'Shared style libraries',
      'Design token export',
      'Team management',
      'Advanced analytics'
    ],
    limits: {
      extractionsPerMonth: -1, // unlimited
      presets: -1, // unlimited
      teamMembers: 10
    }
  }
};

// Stripe payment helpers
export const stripe = {
  // Create checkout session
  createCheckoutSession: async (priceId, customerId = null, metadata = {}) => {
    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId,
          customerId,
          metadata,
          successUrl: `${window.location.origin}/subscription/success`,
          cancelUrl: `${window.location.origin}/subscription/cancelled`,
        }),
      });

      const session = await response.json();
      
      if (session.error) {
        throw new Error(session.error);
      }

      const stripeInstance = await stripePromise;
      const { error } = await stripeInstance.redirectToCheckout({
        sessionId: session.id,
      });

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      throw error;
    }
  },

  // Create customer portal session
  createPortalSession: async (customerId) => {
    try {
      const response = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerId,
          returnUrl: window.location.origin,
        }),
      });

      const session = await response.json();
      
      if (session.error) {
        throw new Error(session.error);
      }

      window.location.href = session.url;
    } catch (error) {
      console.error('Error creating portal session:', error);
      throw error;
    }
  },

  // Get subscription status
  getSubscriptionStatus: async (customerId) => {
    try {
      const response = await fetch(`/api/stripe/subscription-status?customerId=${customerId}`);
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      return data;
    } catch (error) {
      console.error('Error getting subscription status:', error);
      throw error;
    }
  }
};

// Utility functions
export const getPlanById = (planId) => {
  return Object.values(SUBSCRIPTION_PLANS).find(plan => plan.id === planId) || SUBSCRIPTION_PLANS.FREE;
};

export const canUserPerformAction = (userPlan, action, currentUsage = {}) => {
  const plan = getPlanById(userPlan);
  
  switch (action) {
    case 'extract_style':
      if (plan.limits.extractionsPerMonth === -1) return true;
      return (currentUsage.extractionsThisMonth || 0) < plan.limits.extractionsPerMonth;
    
    case 'create_preset':
      if (plan.limits.presets === -1) return true;
      return (currentUsage.presets || 0) < plan.limits.presets;
    
    case 'access_figma_plugin':
      return plan.id !== 'free';
    
    case 'team_features':
      return plan.id === 'team';
    
    case 'add_team_member':
      if (plan.id !== 'team') return false;
      if (plan.limits.teamMembers === -1) return true;
      return (currentUsage.teamMembers || 0) < plan.limits.teamMembers;
    
    default:
      return true;
  }
};

export const getUpgradeMessage = (action) => {
  const messages = {
    extract_style: 'Upgrade to Pro for unlimited style extractions',
    create_preset: 'Upgrade to Pro for unlimited presets',
    access_figma_plugin: 'Upgrade to Pro to access the Figma plugin',
    team_features: 'Upgrade to Team plan for collaboration features',
    add_team_member: 'Upgrade to Team plan or remove members to add more'
  };
  
  return messages[action] || 'Upgrade your plan to access this feature';
};
