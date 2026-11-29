import React from 'react'
import { CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react'
import Link from 'next/link'

export default function UpgradePage() {
  const plans = [
    {
      name: 'SmartSpend Student / Free',
      price: '₹0',
      period: 'forever',
      description: 'Everything you need for personal expense tracking and AI budgeting.',
      current: true,
      features: [
        'Unlimited Budgets & Expense Categories',
        'Income & Net Balance Tracking',
        'Gemini AI Natural-Language Expense Entry',
        'SmartSpend AI Financial Chat Assistant',
        'Month-wise & Category Analytics + Alerts',
      ],
    },
    {
      name: 'SmartSpend Pro',
      price: '₹199',
      period: '/month',
      description: 'Upcoming features planned for future releases.',
      current: false,
      features: [
        'Everything in Free',
        'Voice-to-Expense Input',
        'PDF & CSV Monthly Statement Export',
        'Multi-Currency Support',
        'Recurring Bill Reminders',
      ],
    },
  ]

  return (
    <div className='p-8 max-w-5xl'>
      <div className='flex items-center gap-2 mb-1'>
        <ShieldCheck className='w-7 h-7 text-indigo-600' />
        <h2 className='font-bold text-3xl'>SmartSpend Plans</h2>
      </div>
      <p className='text-gray-500 text-sm mb-8'>
        You are currently using the full academic edition with Gemini AI & Analytics enabled.
      </p>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`p-6 rounded-2xl border bg-white flex flex-col justify-between ${
              plan.current ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-slate-200'
            }`}
          >
            <div>
              <div className='flex items-center justify-between'>
                <h3 className='font-bold text-lg'>{plan.name}</h3>
                {plan.current && (
                  <span className='text-xs font-semibold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full'>
                    Active Plan
                  </span>
                )}
              </div>
              <div className='mt-3 flex items-baseline gap-1'>
                <span className='text-3xl font-extrabold'>{plan.price}</span>
                <span className='text-sm text-slate-500'>{plan.period}</span>
              </div>
              <p className='text-xs text-slate-500 mt-2'>{plan.description}</p>

              <ul className='mt-5 space-y-2.5'>
                {plan.features.map((f) => (
                  <li key={f} className='flex items-center gap-2 text-sm text-slate-700'>
                    <CheckCircle2 className='w-4 h-4 text-emerald-600 shrink-0' />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className='mt-6'>
              {plan.current ? (
                <Link
                  href='/dashboard'
                  className='w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors'
                >
                  <Sparkles className='w-4 h-4' />
                  <span>Back to Dashboard</span>
                </Link>
              ) : (
                <button
                  disabled
                  className='w-full py-2.5 px-4 rounded-xl bg-slate-100 text-slate-400 text-sm font-medium cursor-not-allowed'
                >
                  Coming Soon
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
