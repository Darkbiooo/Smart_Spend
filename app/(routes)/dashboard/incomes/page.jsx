import React from 'react'
import IncomeList from './_components/IncomeList'

function IncomesPage() {
  return (
    <div className='p-10'>
      <h2 className='font-bold text-3xl'>My Incomes</h2>
      <IncomeList />
    </div>
  )
}

export default IncomesPage
