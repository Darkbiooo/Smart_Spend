import { CircleDollarSign, PiggyBank, ReceiptText, Wallet } from 'lucide-react'
import React, { useEffect, useState } from 'react'

function CardsInfo({ budgetList, incomeList }) {
    const [totalBudget, setTotalBudget] = useState(0)
    const [totalSpend, setTotalSpend] = useState(0)
    const [totalIncome, setTotalIncome] = useState(0)

    useEffect(() => {
        calculateCardInfo()
    }, [budgetList, incomeList])

    const calculateCardInfo = () => {
        let totalBudget_ = 0
        let totalSpend_ = 0
        let totalIncome_ = 0

        budgetList?.forEach(element => { 
            totalBudget_ += Number(element.amount || 0)
            totalSpend_ += Number(element.totalSpend || 0)
        });

        incomeList?.forEach(element => {
            totalIncome_ += Number(element.amount || 0)
        });

        setTotalBudget(totalBudget_)
        setTotalSpend(totalSpend_)
        setTotalIncome(totalIncome_)
    }

    const netBalance = totalIncome - totalSpend

    return (
        <div>
            {budgetList?.length > 0 || incomeList?.length > 0 ? (
                <div className='mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
                    <div className='p-6 border rounded-xl flex items-center justify-between bg-white shadow-xs'>
                        <div>
                            <h2 className='text-xs font-medium text-slate-500 uppercase tracking-wider'>Total Budget</h2>
                            <h2 className='font-bold text-2xl text-slate-800 mt-1'>₹{totalBudget.toLocaleString()}</h2>
                        </div>
                        <PiggyBank className='bg-blue-700 p-2.5 h-11 w-11 rounded-full text-white shrink-0'/>
                    </div>
                    <div className='p-6 border rounded-xl flex items-center justify-between bg-white shadow-xs'>
                        <div>
                            <h2 className='text-xs font-medium text-slate-500 uppercase tracking-wider'>Total Spend</h2>
                            <h2 className='font-bold text-2xl text-slate-800 mt-1'>₹{totalSpend.toLocaleString()}</h2>
                        </div>
                        <ReceiptText className='bg-rose-600 p-2.5 h-11 w-11 rounded-full text-white shrink-0'/>
                    </div>
                    <div className='p-6 border rounded-xl flex items-center justify-between bg-white shadow-xs'>
                        <div>
                            <h2 className='text-xs font-medium text-slate-500 uppercase tracking-wider'>Total Income</h2>
                            <h2 className='font-bold text-2xl text-green-700 mt-1'>₹{totalIncome.toLocaleString()}</h2>
                        </div>
                        <CircleDollarSign className='bg-green-600 p-2.5 h-11 w-11 rounded-full text-white shrink-0'/>
                    </div>
                    <div className='p-6 border rounded-xl flex items-center justify-between bg-white shadow-xs'>
                        <div>
                            <h2 className='text-xs font-medium text-slate-500 uppercase tracking-wider'>Net Balance</h2>
                            <h2 className={`font-bold text-2xl mt-1 ${netBalance >= 0 ? 'text-blue-700' : 'text-red-600'}`}>
                                ₹{netBalance.toLocaleString()}
                            </h2>
                        </div>
                        <Wallet className='bg-indigo-600 p-2.5 h-11 w-11 rounded-full text-white shrink-0'/>
                    </div>
                </div>
            ) : (
                <div className='mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
                    {[1, 2, 3, 4].map((item, index) => (
                        <div key={index} className='h-[100px] w-full bg-slate-200 animate-pulse rounded-xl'></div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default CardsInfo
