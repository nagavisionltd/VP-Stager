import React from 'react';
import { PRICING_TIERS, PricingTier } from '../constants';

interface PricingProps {
  onSelectTier: (tier: PricingTier) => void;
}

export const Pricing: React.FC<PricingProps> = ({ onSelectTier }) => {
  return (
    <section className="py-20 px-6" id="pricing">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-display font-bold text-gray-900 mb-6">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Choose the plan that fits your business. No hidden fees. Cancel anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {PRICING_TIERS.map((tier) => (
            <article
              key={tier.id}
              className={`relative rounded-[2.5rem] p-8 transition-all duration-500 ${
                tier.popular
                  ? 'bg-black text-white shadow-[0_40px_100px_rgba(0,0,0,0.15)] border-2 border-indigo-500 scale-105 z-10'
                  : 'bg-white border border-gray-100 shadow-sm hover:shadow-xl hover:border-gray-200'
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-indigo-600 text-white text-sm font-bold rounded-full">
                  Most Popular
                </div>
              )}

              <div className="mb-8">
                <h3 className={`text-2xl font-display font-bold mb-2 ${tier.popular ? 'text-white' : 'text-gray-900'}`}>
                  {tier.name}
                </h3>
                <div className="flex items-baseline space-x-1">
                  <span className={`text-5xl font-bold ${tier.popular ? 'text-white' : 'text-gray-900'}`}>
                    {tier.price === 0 ? 'Free' : `$${tier.price}`}
                  </span>
                  <span className={`text-gray-500 ${tier.popular ? 'text-gray-300' : ''}`}>
                    /month
                  </span>
                </div>
              </div>

              <ul className="space-y-4 mb-10">
                <li className="flex items-center space-x-3 font-semibold text-lg">
                  <svg className={`w-6 h-6 flex-shrink-0 ${tier.popular ? 'text-indigo-400' : 'text-indigo-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className={tier.popular ? 'text-white' : 'text-gray-900'}>{tier.images} images/month</span>
                </li>
                <li className="flex items-center space-x-3 font-semibold text-lg">
                  <svg className={`w-6 h-6 flex-shrink-0 ${tier.popular ? 'text-indigo-400' : 'text-indigo-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span className={tier.popular ? 'text-white' : 'text-gray-900'}>{tier.videos} videos/month</span>
                </li>
                {tier.features.slice(2).map((feature, idx) => (
                  <li key={idx} className="flex items-center space-x-3">
                    <svg className={`w-5 h-5 flex-shrink-0 ${tier.popular ? 'text-indigo-400' : 'text-indigo-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className={tier.popular ? 'text-gray-200' : 'text-gray-600'}>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => onSelectTier(tier)}
                className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${
                  tier.popular
                    ? 'bg-white text-black hover:bg-gray-100 shadow-lg'
                    : 'bg-black text-white hover:bg-gray-800 shadow-lg'
                }`}
              >
                {tier.cta}
              </button>
            </article>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-gray-500 mb-6">Need a custom plan? <a href="#" className="text-indigo-600 hover:text-indigo-700 font-semibold">Contact us</a> for enterprise solutions.</p>
          <p className="text-sm text-gray-400">All plans include 720p quality. 1080p/4K available on Professional and above. Videos are 4 seconds at 16:9 aspect ratio.</p>
        </div>
      </div>
    </section>
  );
};