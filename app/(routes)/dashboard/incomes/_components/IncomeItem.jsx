"use client"
import React from 'react'
import { Trash } from 'lucide-react'
import { db } from '@/utils/dbConfig'
import { Incomes } from '@/utils/schema'
import { eq } from 'drizzle-orm'
import { toast } from 'sonner'

function IncomeItem({ income, refreshData }) {
    if (!income) return null;

    const deleteIncome = async () => {
        try {
            const result = await db.delete(Incomes)
                .where(eq(Incomes.id, income.id))
                .returning();
            if (result) {
                toast.success("Income source deleted");
                refreshData && refreshData();
            }
        } catch (error) {
            console.error("Error deleting income:", error);
            toast.error("Failed to delete income");
        }
    };

    return (
        <div className='p-5 border rounded-2xl hover:shadow-md h-[170px] flex flex-col justify-between bg-white'>
            <div className='flex gap-2 items-center justify-between'>
                <div className='flex gap-2 items-center'>
                    <h2 className='text-2xl p-3 px-4 bg-green-50 rounded-full'>{income?.icon || '💰'}</h2>
                    <div>
                        <h2 className='font-bold text-slate-800'>{income.name}</h2>
                        <h2 className='text-xs text-slate-400'>
                            {income.createdAt ? new Date(income.createdAt).toLocaleDateString() : 'Income Source'}
                        </h2>
                    </div>
                </div>
                <h2 className='font-bold text-green-700 text-lg'>+ ₹{income.amount}</h2>
            </div>
            <div className='flex justify-between items-center pt-4 border-t border-slate-100'>
                <span className='text-xs text-slate-400 font-medium'>Recurring / One-time</span>
                <button 
                    onClick={deleteIncome}
                    className='text-slate-400 hover:text-red-600 transition-colors p-1 cursor-pointer'
                    title="Delete Income"
                >
                    <Trash className='w-4 h-4' />
                </button>
            </div>
        </div>
    )
}

export default IncomeItem
