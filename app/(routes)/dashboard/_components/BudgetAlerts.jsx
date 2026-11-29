"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, AlertCircle, X, ArrowRight } from 'lucide-react'

function BudgetAlerts({ budgetList = [] }) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed || !budgetList || budgetList.length === 0) return null

  const alerts = budgetList
    .map(b => {
      const amount = Number(b.amount || 0)
      const spent = Number(b.totalSpend || 0)
      const perc = amount > 0 ? (spent / amount) * 100 : 0
      return { ...b, amount, spent, perc }
    })
    .filter(b => b.amount > 0 && b.perc >= 80)
    .sort((a, b) => b.perc - a.perc)

  if (alerts.length === 0) return null

  const hasExceeded = alerts.some(a => a.perc >= 100)

  return (
    <div
      className={`my-4 p-4 rounded-2xl border shadow-xs ${
        hasExceeded
          ? 'bg-red-50 border-red-200 text-red-900'
          : 'bg-amber-50 border-amber-200 text-amber-900'
      }`}
    >
      <div className='flex items-start justify-between gap-3'>
        <div className='flex items-start gap-3'>
          <div className={`p-2 rounded-xl shrink-0 ${hasExceeded ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
            {hasExceeded ? <AlertCircle className='w-5 h-5' /> : <AlertTriangle className='w-5 h-5' />}
          </div>
          <div>
            <h3 className='font-bold text-sm'>
              {hasExceeded ? 'Budget Limit Exceeded Alert' : 'Approaching Budget Limit Warning'}
            </h3>
            <p className='text-xs opacity-80 mt-0.5'>
              {alerts.length} {alerts.length === 1 ? 'category has' : 'categories have'} reached 80% or more of the monthly limit:
            </p>
            <div className='flex flex-wrap gap-2 mt-2.5'>
              {alerts.map(item => {
                const over = item.perc >= 100
                return (
                  <Link
                    key={item.id}
                    href={`/dashboard/expenses/${item.id}`}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border transition-all hover:shadow-xs ${
                      over
                        ? 'bg-white border-red-200 text-red-700 hover:bg-red-100/60'
                        : 'bg-white border-amber-200 text-amber-800 hover:bg-amber-100/60'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.name}</span>
                    <span className='font-bold'>({Math.round(item.perc)}%)</span>
                    <ArrowRight className='w-3 h-3' />
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss budget alerts"
          className='p-1 rounded-lg hover:bg-black/5 transition-colors cursor-pointer shrink-0'
        >
          <X className='w-4 h-4' />
        </button>
      </div>
    </div>
  )
}

export default BudgetAlerts
