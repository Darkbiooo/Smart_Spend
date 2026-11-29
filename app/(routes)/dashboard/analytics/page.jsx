"use client"
import React, { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { db } from '@/utils/dbConfig'
import { Budgets, Expenses, Incomes } from '@/utils/schema'
import { desc, eq, getTableColumns, sql } from 'drizzle-orm'
import BarChartDashboard from '../_components/BarChartDashboard'
import MonthlyAnalyticsChart from '../_components/MonthlyAnalyticsChart'
import BudgetAlerts from '../_components/BudgetAlerts'
import Link from 'next/link'

export default function AnalyticsPage() {
  const { user } = useUser()
  const [budgetList, setBudgetList] = useState([])
  const [expenseList, setExpenseList] = useState([])
  const [incomeList, setIncomeList] = useState([])

  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user])

  const fetchData = async () => {
    const userEmail = user?.primaryEmailAddress?.emailAddress
    if (!userEmail) return

    const [budgets, incomes, expenses] = await Promise.all([
      db.select({
        ...getTableColumns(Budgets),
        totalSpend: sql`sum(${Expenses.amount})`.mapWith(Number),
        totalItem: sql`count(${Expenses.id})`.mapWith(Number),
      })
        .from(Budgets)
        .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
        .where(eq(Budgets.createdBy, userEmail))
        .groupBy(Budgets.id)
        .orderBy(desc(Budgets.id)),
      db.select()
        .from(Incomes)
        .where(eq(Incomes.createdBy, userEmail))
        .orderBy(desc(Incomes.id)),
      db.select({
        id: Expenses.id,
        name: Expenses.name,
        amount: Expenses.amount,
        createdAt: Expenses.createdAt,
        paymentMethod: Expenses.paymentMethod,
      })
        .from(Budgets)
        .rightJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
        .where(eq(Budgets.createdBy, userEmail))
        .orderBy(desc(Expenses.id)),
    ])

    setBudgetList(budgets)
    setIncomeList(incomes)
    setExpenseList(expenses)
  }

  return (
    <div className='p-8 space-y-6'>
      <div>
        <h2 className='font-bold text-3xl'>Analytics & Budget Alerts</h2>
        <p className='text-gray-500 text-sm mt-1'>
          Category-wise limits, month-wise income vs. expense trends, and payment breakdowns
        </p>
      </div>

      <BudgetAlerts budgetList={budgetList} />

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        <BarChartDashboard budgetList={budgetList} />
        <MonthlyAnalyticsChart
          expenseList={expenseList}
          incomeList={incomeList}
          budgetList={budgetList}
        />
      </div>

      {/* Budget Health Table */}
      <div className='border rounded-xl p-5 bg-white'>
        <h3 className='font-bold text-lg mb-3'>Category Budget Health</h3>
        {budgetList.length === 0 ? (
          <p className='text-sm text-slate-400'>No budgets created yet.</p>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full text-sm text-left'>
              <thead>
                <tr className='border-b text-slate-500 text-xs uppercase'>
                  <th className='py-2.5 px-3'>Category</th>
                  <th className='py-2.5 px-3'>Limit</th>
                  <th className='py-2.5 px-3'>Spent</th>
                  <th className='py-2.5 px-3'>Usage</th>
                  <th className='py-2.5 px-3'>Status</th>
                </tr>
              </thead>
              <tbody>
                {budgetList.map((b) => {
                  const limit = Number(b.amount || 0)
                  const spent = Number(b.totalSpend || 0)
                  const perc = limit > 0 ? Math.round((spent / limit) * 100) : 0
                  const status =
                    perc >= 100
                      ? { label: 'Exceeded', cls: 'bg-red-100 text-red-700' }
                      : perc >= 80
                        ? { label: 'Near Limit', cls: 'bg-amber-100 text-amber-800' }
                        : { label: 'Healthy', cls: 'bg-emerald-100 text-emerald-700' }

                  return (
                    <tr key={b.id} className='border-b last:border-0 hover:bg-slate-50'>
                      <td className='py-3 px-3 font-medium'>
                        <Link href={`/dashboard/expenses/${b.id}`} className='hover:underline flex items-center gap-2'>
                          <span>{b.icon}</span>
                          <span>{b.name}</span>
                        </Link>
                      </td>
                      <td className='py-3 px-3'>₹{limit.toLocaleString('en-IN')}</td>
                      <td className='py-3 px-3'>₹{spent.toLocaleString('en-IN')}</td>
                      <td className='py-3 px-3 font-semibold'>{perc}%</td>
                      <td className='py-3 px-3'>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${status.cls}`}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
