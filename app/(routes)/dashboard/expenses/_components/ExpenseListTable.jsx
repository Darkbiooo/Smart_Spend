"use client"
import { db } from '@/utils/dbConfig';
import { Expenses } from '@/utils/schema';
import { eq } from 'drizzle-orm';
import { Trash } from 'lucide-react'
import React from 'react'
import { toast } from 'sonner';

function ExpenseListTable({ expensesList, refreshData }) {

    const deleteExpense = async (expense) => {
        try {
            const result = await db.delete(Expenses)
                .where(eq(Expenses.id, expense.id))
                .returning();
            if (result) {
                toast.success("Expense Deleted Successfully");
                refreshData && refreshData();
            }
        } catch (error) {
            console.error("Error deleting expense:", error);
            toast.error("Failed to delete expense");
        }
    }

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return dateStr;
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('en-IN');
    }

    return (
        <div className='mt-3'>
            <div className='grid grid-cols-5 bg-slate-200 p-2 font-semibold text-sm rounded-t-md'>
                <h2 className='font-bold'>Name</h2>
                <h2 className='font-bold'>Amount</h2>
                <h2 className='font-bold'>Date</h2>
                <h2 className='font-bold'>Method</h2>
                <h2 className='font-bold'>Action</h2>
            </div>
            {(!expensesList || expensesList.length === 0) ? (
                <div className='bg-slate-50 p-6 text-center text-sm text-slate-400 border-b rounded-b-md'>
                    No expenses recorded yet.
                </div>
            ) : expensesList.map((expense, index) => (
                <div key={expense.id || index} className='grid grid-cols-5 bg-slate-50 p-2 border-b items-center text-sm'>
                    <h2 className='truncate font-medium'>{expense.name}</h2>
                    <h2 className='font-bold text-slate-800'>₹{Number(expense.amount || 0).toLocaleString('en-IN')}</h2>
                    <h2 className='text-slate-500'>{formatDate(expense.createdAt)}</h2>
                    <h2>
                        <span className='bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-semibold'>
                            {expense.paymentMethod || 'UPI'}
                        </span>
                    </h2>
                    <h2>
                        <Trash className='text-red-600 cursor-pointer w-4 h-4 hover:scale-110 transition-transform'
                        onClick={()=>deleteExpense(expense)}
                        />
                    </h2>
                </div>
            ))}
        </div>
    )
}

export default ExpenseListTable
