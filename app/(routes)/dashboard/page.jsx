"use client"
import { UserButton, useUser } from '@clerk/nextjs';
import React, { useEffect, useState } from 'react';
import CardsInfo from './_components/CardsInfo';
import { db } from '@/utils/dbConfig';
import { desc, eq, getTableColumns, sql } from 'drizzle-orm';
import { Budgets, Expenses } from '@/utils/schema';
import BarChartDashboard from './_components/BarChartDashboard';
import BudgetItem from './budgets/_components/BudgetItem';
import ExpenseListTable from './expenses/_components/ExpenseListTable';

export default function Dashboard() {
  const { user } = useUser()
  const [budgetList, setBudgetList] = useState([])
  const [expenseList, setExpenseList] = useState([])

  useEffect(() => {
    user && getBudgetList();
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
    getAllExpenses()
  }

  const getAllExpenses = async () => {
    const result = await db.select({
      id:Expenses.id,
      name:Expenses.name,
      amount:Expenses.amount,
      createdAt:Expenses.createdAt
    }).from(Budgets)
    .rightJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
    .where(eq(Budgets.createdBy, user?.primaryEmailAddress?.emailAddress))
    .orderBy(desc(Expenses.id))

    setExpenseList(result)
  }

  return (
    <div className='p-8'>
      <h2 className='font-bold text-3xl'>Hi, {user?.fullName} ✌️</h2>
      <p className='text-gray-500'>Here's what's happening with your money, lets manage it better</p>
      <CardsInfo budgetList={budgetList} />
      <div className='grid grid-cols-1 md:grid-cols-3 gap-5 mt-6'>
        <div className='md:col-span-2'>
          <BarChartDashboard
            budgetList={budgetList}
          />
          <h2 className='font-bold text-lg mt-3'>Latest Expenses</h2>
          <ExpenseListTable
            expensesList={expenseList}
            refreshData={()=>getBudgetList()}
          />
        </div>
        <div className='grid gap-5'>
          <h2 className='font-bold text-lg'>Latest Budgets</h2>
          {budgetList.map((budget, index) => (
            <BudgetItem budget={budget} key={index}/>
          ))}
        </div>
      </div>
    </div>
  );
}
