"use client"
import React, { useEffect, useState } from 'react'
import CreateIncome from './CreateIncome'
import IncomeItem from './IncomeItem'
import { db } from '@/utils/dbConfig'
import { Incomes } from '@/utils/schema'
import { useUser } from '@clerk/nextjs'
import { desc, eq } from 'drizzle-orm'

function IncomeList() {
  const [incomeList, setIncomeList] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useUser()

  useEffect(() => {
    if (user) {
      getIncomeList()
    }
  }, [user])

  const getIncomeList = async () => {
    const userEmail = user?.primaryEmailAddress?.emailAddress
    if (!userEmail) return

    try {
      setLoading(true)
      const result = await db.select()
        .from(Incomes)
        .where(eq(Incomes.createdBy, userEmail))
        .orderBy(desc(Incomes.id))

      setIncomeList(result)
    } catch (error) {
      console.error("Error fetching incomes:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='mt-7'>
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
        <CreateIncome refreshData={() => getIncomeList()} />
        {incomeList?.length > 0 ? incomeList.map((income, index) => (
          <IncomeItem key={income.id || index} income={income} refreshData={() => getIncomeList()} />
        )) : loading ? (
          [1, 2, 3].map((item, index) => (
            <div key={index} className='w-full bg-slate-200 rounded-lg h-[170px] animate-pulse'></div>
          ))
        ) : null}
      </div>
    </div>
  )
}

export default IncomeList
