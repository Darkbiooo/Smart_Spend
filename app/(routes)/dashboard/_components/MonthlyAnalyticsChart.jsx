"use client"
import React, { useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts'

const COLORS = ['#4845d2', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899']

function parseDateSafe(dateStr) {
  if (!dateStr) return null
  // Handle DD/MM/YYYY if present
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    const [d, m, y] = dateStr.split('/').map(Number)
    return new Date(y, m - 1, d)
  }
  const parsed = new Date(dateStr)
  return isNaN(parsed.getTime()) ? null : parsed
}

function getMonthKey(dateObj) {
  const year = dateObj.getFullYear()
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  const d = new Date(year, month - 1, 1)
  return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
}

function MonthlyAnalyticsChart({ expenseList = [], incomeList = [], budgetList = [] }) {
  const [activeTab, setActiveTab] = useState('monthly')

  const monthlyData = useMemo(() => {
    const map = new Map()

    expenseList.forEach(item => {
      const d = parseDateSafe(item.createdAt)
      if (!d) return
      const key = getMonthKey(d)
      if (!map.has(key)) map.set(key, { key, month: formatMonthLabel(key), income: 0, expense: 0 })
      map.get(key).expense += Number(item.amount || 0)
    })

    incomeList.forEach(item => {
      const d = parseDateSafe(item.createdAt)
      if (!d) return
      const key = getMonthKey(d)
      if (!map.has(key)) map.set(key, { key, month: formatMonthLabel(key), income: 0, expense: 0 })
      map.get(key).income += Number(item.amount || 0)
    })

    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key))
  }, [expenseList, incomeList])

  const categoryData = useMemo(() => {
    return budgetList
      .map(b => ({
        name: b.name,
        value: Number(b.totalSpend || 0),
      }))
      .filter(b => b.value > 0)
  }, [budgetList])

  const paymentData = useMemo(() => {
    const counts = {}
    expenseList.forEach(exp => {
      const method = exp.paymentMethod || 'UPI'
      counts[method] = (counts[method] || 0) + Number(exp.amount || 0)
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [expenseList])

  return (
    <div className='border rounded-lg p-5 bg-white'>
      <div className='flex flex-wrap items-center justify-between gap-2 mb-4'>
        <div>
          <h2 className='font-bold text-lg'>Analytics Overview</h2>
          <p className='text-xs text-slate-500'>Month-wise cashflow, category share & payment methods</p>
        </div>
        <div className='flex gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium'>
          <button
            type="button"
            onClick={() => setActiveTab('monthly')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'monthly' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Month-wise
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('category')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'category' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('payment')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'payment' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Payment Methods
          </button>
        </div>
      </div>

      {activeTab === 'monthly' && (
        monthlyData.length > 0 ? (
          <ResponsiveContainer width='100%' height={300}>
            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey='month' tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`} />
              <Legend />
              <Bar dataKey='income' fill='#10b981' name='Income' radius={[6, 6, 0, 0]} />
              <Bar dataKey='expense' fill='#4845d2' name='Expenses' radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className='h-[300px] flex items-center justify-center text-sm text-slate-400'>
            Add income or expenses to see month-wise analytics.
          </div>
        )
      )}

      {activeTab === 'category' && (
        categoryData.length > 0 ? (
          <ResponsiveContainer width='100%' height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                dataKey='value'
                nameKey='name'
                cx='50%'
                cy='50%'
                innerRadius={60}
                outerRadius={105}
                paddingAngle={3}
                label={({ name, percent }) => `${name} (${Math.round(percent * 100)}%)`}
              >
                {categoryData.map((entry, idx) => (
                  <Cell key={`cat-${idx}`} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className='h-[300px] flex items-center justify-center text-sm text-slate-400'>
            No category spending recorded yet.
          </div>
        )
      )}

      {activeTab === 'payment' && (
        paymentData.length > 0 ? (
          <ResponsiveContainer width='100%' height={300}>
            <PieChart>
              <Pie
                data={paymentData}
                dataKey='value'
                nameKey='name'
                cx='50%'
                cy='50%'
                innerRadius={60}
                outerRadius={105}
                paddingAngle={3}
                label={({ name, percent }) => `${name} (${Math.round(percent * 100)}%)`}
              >
                {paymentData.map((entry, idx) => (
                  <Cell key={`pay-${idx}`} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className='h-[300px] flex items-center justify-center text-sm text-slate-400'>
            No payment method data recorded yet.
          </div>
        )
      )}
    </div>
  )
}

export default MonthlyAnalyticsChart
