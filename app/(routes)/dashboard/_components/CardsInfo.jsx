import { PiggyBank, ReceiptText, Wallet } from 'lucide-react'
import React, { useEffect, useState } from 'react'

function CardsInfo({ budgetList }) {
    const [TotalBudget, setTotalBudget] = useState(0)
    const [TotalSpend, setTotalSpend] = useState(0)

    useEffect(() => {
        budgetList && calculateCardInfo()
    }, [budgetList])

    const calculateCardInfo = () => {
        let TotalBudget_ = 0
        let totalSpend_ = 0
        budgetList.forEach(element => { 
            TotalBudget_ = TotalBudget_ + Number(element.amount || 0)
            totalSpend_ = totalSpend_ + Number(element.totalSpend || 0)
        });
        setTotalBudget(TotalBudget_)
        setTotalSpend(totalSpend_)
    }

    return (
        <div>
            {budgetList?.length > 0 ? (
                <div className='mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
                    <div className='p-7 border rounded-lg flex items-center justify-between'>
                        <div>
                            <h2 className='text-sm'>Total Budget</h2>
                            <h2 className='font-bold text-2xl'>₹{TotalBudget}</h2>
                        </div>
                        <PiggyBank className='bg-blue-800 p-3 h-12 w-12 rounded-full text-white'/>
                    </div>
                    <div className='p-7 border rounded-lg flex items-center justify-between'>
                        <div>
                            <h2 className='text-sm'>Total Spend</h2>
                            <h2 className='font-bold text-2xl'>₹{TotalSpend}</h2>
                        </div>
                        <ReceiptText className='bg-blue-800 p-3 h-12 w-12 rounded-full text-white'/>
                    </div>
                    <div className='p-7 border rounded-lg flex items-center justify-between'>
                        <div>
                            <h2 className='text-sm'>No. of Budgets</h2>
                            <h2 className='font-bold text-2xl'>{budgetList?.length}</h2>
                        </div>
                        <Wallet className='bg-blue-800 p-3 h-12 w-12 rounded-full text-white'/>
                    </div>
                </div>
            ) : (
                <div className='mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
                    {[1, 2, 3].map((item, index) => (
                        <div key={index} className='h-[110px] w-full bg-slate-200 animate-pulse rounded-lg'></div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default CardsInfo
