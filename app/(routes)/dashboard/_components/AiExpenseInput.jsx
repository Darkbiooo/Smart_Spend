"use client"
import React, { useState } from 'react'
import { Sparkles, ArrowRight, Loader2, Zap, Check, X, ChevronDown } from 'lucide-react'
import { db } from '@/utils/dbConfig'
import { Expenses } from '@/utils/schema'
import { toast } from 'sonner'

function AiExpenseInput({ budgetList, refreshData }) {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  // Preview/confirmation state
  const [preview, setPreview] = useState(null) // { name, amount, paymentMethod, budgetId }
  const [saving, setSaving] = useState(false)

  const quickSamples = [
    "Spent 350 on groceries yesterday using UPI",
    "Paid 1200 for electricity bill with Card",
    "Spent 80 on coffee in Cash",
    "Bought medicines for 450 via Net Banking"
  ]

  const findBestBudget = (categoryName) => {
    if (!categoryName || !budgetList?.length) return budgetList?.[0] || null
    const q = categoryName.toLowerCase()
    // exact match
    const exact = budgetList.find(b => b.name.toLowerCase() === q)
    if (exact) return exact
    // substring match (AI category inside budget name or vice versa)
    const sub = budgetList.find(b =>
      b.name.toLowerCase().includes(q) || q.includes(b.name.toLowerCase())
    )
    return sub || null // null = no match found → user must choose
  }

  const handleAiSubmit = async (e) => {
    e?.preventDefault()
    if (!prompt.trim()) return

    if (!budgetList || budgetList.length === 0) {
      toast.error("Please create at least one Budget before logging expenses.")
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/ai-parse-expense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, budgetList })
      })

      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error || 'AI parsing failed')

      const data = json.data

      if (!data.amount || Number(data.amount) <= 0) {
        toast.error("Could not detect a valid expense amount. Please include a number (e.g. 350).")
        return
      }

      const matched = findBestBudget(data.budgetCategory)
      // Always show confirmation preview — user can verify/change budget before saving
      setPreview({
        name: data.name,
        amount: String(data.amount),
        paymentMethod: data.paymentMethod || 'UPI',
        budgetId: matched ? matched.id : (budgetList[0]?.id ?? null),
        aiCategory: data.budgetCategory,
        noMatch: !matched,
      })
      setPrompt('')
    } catch (error) {
      console.error("AI Expense Parse Error:", error)
      toast.error("AI parsing failed. Try rephrasing or check your Gemini API key.")
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async () => {
    if (!preview) return
    setSaving(true)
    try {
      await db.insert(Expenses).values({
        name: preview.name,
        amount: preview.amount,
        budgetId: Number(preview.budgetId),
        paymentMethod: preview.paymentMethod,
        createdAt: new Date().toISOString()
      }).returning({ insertedId: Expenses.id })

      const targetBudget = budgetList.find(b => b.id === Number(preview.budgetId))
      toast.success(`✨ Added "${preview.name}" · ₹${preview.amount} · ${preview.paymentMethod} → ${targetBudget?.name}`)

      // Budget limit warnings
      const budgetLimit = Number(targetBudget?.amount || 0)
      const newTotalSpend = Number(targetBudget?.totalSpend || 0) + Number(preview.amount || 0)
      if (budgetLimit > 0) {
        const usagePerc = (newTotalSpend / budgetLimit) * 100
        if (usagePerc >= 100) {
          toast.error(`🚨 "${targetBudget.name}" budget exceeded! (${Math.round(usagePerc)}% used)`)
        } else if (usagePerc >= 80) {
          toast.warning(`⚠️ "${targetBudget.name}" is at ${Math.round(usagePerc)}% of its budget limit!`)
        }
      }

      setPreview(null)
      refreshData && refreshData()
    } catch (err) {
      console.error(err)
      toast.error("Failed to save expense.")
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setPreview(null)
    toast.info("Expense discarded.")
  }

  const PAYMENT_METHODS = ['UPI', 'Cash', 'Credit Card', 'Debit Card', 'Net Banking']

  return (
    <div className='my-5 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border border-indigo-100 shadow-xs overflow-hidden'>
      {/* Header & Input */}
      <div className='p-4'>
        <div className='flex items-center gap-2 mb-3'>
          <Sparkles className='w-5 h-5 text-indigo-600 animate-pulse' />
          <h3 className='font-bold text-sm text-indigo-900'>SmartSpend AI — Natural Language Expense Entry</h3>
          <span className='bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase flex items-center gap-1'>
            <Zap className='w-2.5 h-2.5' />
            Gemini AI
          </span>
        </div>

        <form onSubmit={handleAiSubmit} className='flex gap-2 items-center'>
          <div className='relative flex-1'>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. 'Paid 1200 for electricity bill via UPI'..."
              className='w-full px-4 py-2.5 rounded-xl border border-indigo-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs'
            />
          </div>
          <button
            type="submit"
            disabled={!prompt.trim() || loading}
            className='flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl transition-colors disabled:opacity-50 cursor-pointer shrink-0 shadow-xs'
          >
            {loading ? (
              <><Loader2 className='w-4 h-4 animate-spin' /><span>Parsing...</span></>
            ) : (
              <><span>Add with AI</span><ArrowRight className='w-4 h-4' /></>
            )}
          </button>
        </form>

        <div className='flex flex-wrap items-center gap-2 mt-2.5 pt-2 border-t border-indigo-100/60'>
          <span className='text-[11px] text-slate-500 font-medium'>Try:</span>
          {quickSamples.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPrompt(sample)}
              className='text-[11px] bg-white/80 hover:bg-white text-indigo-700 border border-indigo-100 px-2.5 py-1 rounded-lg transition-all cursor-pointer'
            >
              "{sample}"
            </button>
          ))}
        </div>
      </div>

      {/* Confirmation Preview Panel */}
      {preview && (
        <div className='border-t border-indigo-200 bg-white p-4 space-y-3'>
          <div className='flex items-center justify-between'>
            <p className='text-xs font-semibold text-indigo-800 uppercase tracking-wide flex items-center gap-1.5'>
              <Sparkles className='w-3.5 h-3.5' />
              AI Parsed — Confirm before saving
            </p>
            {preview.noMatch && (
              <span className='text-[10px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full'>
                ⚠ No matching budget — please select
              </span>
            )}
          </div>

          <div className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
            {/* Name */}
            <div>
              <label className='block text-[10px] font-medium text-slate-500 mb-1'>Expense Name</label>
              <input
                type="text"
                value={preview.name}
                onChange={e => setPreview(p => ({ ...p, name: e.target.value }))}
                className='w-full px-2.5 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50'
              />
            </div>

            {/* Amount */}
            <div>
              <label className='block text-[10px] font-medium text-slate-500 mb-1'>Amount (₹)</label>
              <input
                type="number"
                value={preview.amount}
                onChange={e => setPreview(p => ({ ...p, amount: e.target.value }))}
                className='w-full px-2.5 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50'
              />
            </div>

            {/* Payment Method */}
            <div>
              <label className='block text-[10px] font-medium text-slate-500 mb-1'>Payment Method</label>
              <div className='relative'>
                <select
                  value={preview.paymentMethod}
                  onChange={e => setPreview(p => ({ ...p, paymentMethod: e.target.value }))}
                  className='w-full appearance-none px-2.5 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 cursor-pointer pr-7'
                >
                  {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <ChevronDown className='absolute right-2 top-2 w-3.5 h-3.5 text-slate-400 pointer-events-none' />
              </div>
            </div>

            {/* Budget Category — user can fix this */}
            <div>
              <label className={`block text-[10px] font-medium mb-1 ${preview.noMatch ? 'text-amber-700' : 'text-slate-500'}`}>
                Budget Category{preview.noMatch ? ' *' : ''}
              </label>
              <div className='relative'>
                <select
                  value={preview.budgetId ?? ''}
                  onChange={e => setPreview(p => ({ ...p, budgetId: Number(e.target.value), noMatch: false }))}
                  className={`w-full appearance-none px-2.5 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer pr-7 ${
                    preview.noMatch ? 'border-amber-400 bg-amber-50 text-amber-900' : 'bg-slate-50'
                  }`}
                >
                  {budgetList.map(b => (
                    <option key={b.id} value={b.id}>{b.icon} {b.name}</option>
                  ))}
                </select>
                <ChevronDown className='absolute right-2 top-2 w-3.5 h-3.5 text-slate-400 pointer-events-none' />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className='flex items-center gap-2 pt-1'>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={saving || !preview.budgetId}
              className='flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium rounded-xl transition-colors cursor-pointer'
            >
              {saving ? <Loader2 className='w-4 h-4 animate-spin' /> : <Check className='w-4 h-4' />}
              <span>{saving ? 'Saving...' : 'Confirm & Save'}</span>
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className='flex items-center gap-1.5 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 text-sm font-medium rounded-xl transition-colors cursor-pointer'
            >
              <X className='w-4 h-4' />
              <span>Discard</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AiExpenseInput
