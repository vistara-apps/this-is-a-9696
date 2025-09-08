import { useState } from 'react';
import { Crown, Check, Zap } from 'lucide-react';
import { usePaymentContext } from '../hooks/usePaymentContext';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';

export default function SubscriptionUpgrade() {
  const [loading, setLoading] = useState(false);
  const [upgrading, setUpgrading] = useState(null);
  const { createSession } = usePaymentContext();
  const { subscriptionTier, setSubscriptionTier } = useStore();

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      features: [
        '5 style extractions per month',
        'Basic style preview',
        'CSS & Tailwind export',
      ],
      limitations: ['Limited extractions', 'No team features'],
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '$5',
      period: '/month',
      features: [
        'Unlimited style extractions',
        'Figma plugin access',
        'Advanced style management',
        'Export to design tokens',
        'Priority support',
      ],
      popular: true,
    },
    {
      id: 'team',
      name: 'Team',
      price: '$20',
      period: '/month',
      features: [
        'Everything in Pro',
        'Team collaboration',
        'Shared style libraries',
        'Team management',
        'Advanced analytics',
        'Custom integrations',
      ],
    },
  ];

  const handleUpgrade = async (planId) => {
    if (planId === 'free') return;
    
    setUpgrading(planId);
    setLoading(true);

    try {
      const amount = planId === 'pro' ? '$5.00' : '$20.00';
      await createSession(amount);
      
      setSubscriptionTier(planId);
      toast.success(`Successfully upgraded to ${planId} plan!`);
    } catch (error) {
      toast.error('Payment failed. Please try again.');
      console.error('Payment error:', error);
    } finally {
      setLoading(false);
      setUpgrading(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <Crown className="w-12 h-12 text-primary mx-auto mb-4" />
        <h2 className="text-3xl font-bold mb-2">Choose Your Plan</h2>
        <p className="text-accent">Unlock the full power of Style Weaver</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`card relative ${
              plan.popular ? 'border-primary shadow-lg' : ''
            } ${subscriptionTier === plan.id ? 'bg-primary/10' : ''}`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-primary text-white px-3 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </span>
              </div>
            )}

            <div className="p-6">
              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                <div className="text-3xl font-bold">
                  {plan.price}
                  {plan.period && <span className="text-base text-accent">{plan.period}</span>}
                </div>
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
                {plan.limitations?.map((limitation, index) => (
                  <li key={index} className="flex items-center space-x-2 text-accent/70">
                    <span className="w-4 h-4 flex-shrink-0">×</span>
                    <span className="text-sm">{limitation}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleUpgrade(plan.id)}
                disabled={loading || subscriptionTier === plan.id}
                className={`w-full py-2 px-4 rounded-md transition-colors ${
                  subscriptionTier === plan.id
                    ? 'bg-green-600 text-white cursor-default'
                    : plan.id === 'free'
                    ? 'btn-secondary'
                    : 'btn-primary'
                } ${loading && upgrading === plan.id ? 'opacity-50' : ''}`}
              >
                {subscriptionTier === plan.id ? (
                  'Current Plan'
                ) : loading && upgrading === plan.id ? (
                  <div className="flex items-center justify-center space-x-2">
                    <Zap className="w-4 h-4 animate-pulse" />
                    <span>Processing...</span>
                  </div>
                ) : plan.id === 'free' ? (
                  'Current Plan'
                ) : (
                  `Upgrade to ${plan.name}`
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 text-center text-sm text-accent">
        <p>All plans include a 14-day free trial. Cancel anytime.</p>
      </div>
    </div>
  );
}