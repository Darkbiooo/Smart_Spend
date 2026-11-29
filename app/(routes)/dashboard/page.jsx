"use client"
import { UserButton, useUser } from '@clerk/nextjs';
import React, { useEffect, useState } from 'react';
import CardsInfo from './_components/CardsInfo';
import { db } from '@/utils/dbConfig';
import { desc, eq, getTableColumns, sql } from 'drizzle-orm';
import { Budgets, Expenses, Incomes } from '@/utils/schema';
import BarChartDashboard from './_components/BarChartDashboard';
import BudgetItem from './budgets/_components/BudgetItem';
import ExpenseListTable from './expenses/_components/ExpenseListTable';
import AiExpenseInput from './_components/AiExpenseInput';
import AiChatAssistant from './_components/AiChatAssistant';
import BudgetAlerts from './_components/BudgetAlerts';
import MonthlyAnalyticsChart from './_components/MonthlyAnalyticsChart';

export default function Dashboard() {
  const { user } = useUser()
  const [budgetList, setBudgetList] = useState([])
  const [expenseList, setExpenseList] = useState([])
  const [incomeList, setIncomeList] = useState([])

  useEffect(() => {
    if (user) {
      getBudgetList();
      getIncomeList();
    }
  }, [user])

  const getBudgetList = async () => {
    const userEmail = user?.primaryEmailAddress?.emailAddress
    if (!userEmail) return

    const result = await db.select({
      ...getTableColumns(Budgets),
      totalSpend: sql`sum(${Expenses.amount})`.mapWith(Number),
      totalItem: sql`count(${Expenses.id})`.mapWith(Number)
    }).from(Budgets)
      .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
      .where(eq(Budgets.createdBy, userEmail))
      .groupBy(Budgets.id)
      .orderBy(desc(Budgets.id))

    setBudgetList(result);
    getAllExpenses();
  }

  const getIncomeList = async () => {
    const userEmail = user?.primaryEmailAddress?.emailAddress
    if (!userEmail) return

    const result = await db.select()
      .from(Incomes)
      .where(eq(Incomes.createdBy, userEmail))
      .orderBy(desc(Incomes.id))

    setIncomeList(result);
  }

  const getAllExpenses = async () => {
    const userEmail = user?.primaryEmailAddress?.emailAddress
    if (!userEmail) return

    const result = await db.select({
      id: Expenses.id,
      name: Expenses.name,
      amount: Expenses.amount,
      createdAt: Expenses.createdAt,
      paymentMethod: Expenses.paymentMethod,
    }).from(Budgets)
      .rightJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
      .where(eq(Budgets.createdBy, userEmail))
      .orderBy(desc(Expenses.id))

    setExpenseList(result)
  }

  return (
    <div className='p-8'>
      <h2 className='font-bold text-3xl'>Hi, {user?.fullName} ✌️</h2>
      <p className='text-gray-500'>Here's what's happening with your money, let's manage it better</p>
      
      {/* AI NLP Quick Add Input Bar */}
      <AiExpenseInput 
        budgetList={budgetList}
        refreshData={() => {
          getBudgetList();
          getIncomeList();
        }}
      />

      {/* Budget Limit Warnings & Alerts */}
      <BudgetAlerts budgetList={budgetList} />

      {/* 4 Summary Cards: Budget, Spend, Income, Balance */}
      <CardsInfo budgetList={budgetList} incomeList={incomeList} />

      <div className='grid grid-cols-1 md:grid-cols-3 gap-5 mt-6'>
        <div className='md:col-span-2 space-y-5'>
          <BarChartDashboard
            budgetList={budgetList}
          />
          <MonthlyAnalyticsChart
            expenseList={expenseList}
            incomeList={incomeList}
            budgetList={budgetList}
          />
          <h2 className='font-bold text-lg mt-5 mb-2'>Latest Expenses</h2>
          <ExpenseListTable
            expensesList={expenseList}
            refreshData={() => {
              getBudgetList();
              getIncomeList();
            }}
          />
        </div>
        <div className='grid gap-5'>
          <h2 className='font-bold text-lg'>Latest Budgets</h2>
          {budgetList.map((budget, index) => (
            <BudgetItem budget={budget} key={budget.id || index}/>
          ))}
        </div>
      </div>

      {/* Floating AI Financial Assistant Chatbot */}
      <AiChatAssistant 
        budgetList={budgetList}
        expenseList={expenseList}
        incomeList={incomeList}
      />
    </div>
  );
}
