"use client"
import React, { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button';
import { useUser } from '@clerk/nextjs';
import { db } from '@/utils/dbConfig';
import { Expenses } from '@/utils/schema';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

function AddExpense({ budgetId, refreshData }) {
    const { user } = useUser();
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('UPI');
    const [loading, setLoading] = useState(false);

    const addNewExpenses = async () => {
        setLoading(true);
        try {
            const result = await db.insert(Expenses).values({
                name: name,
                amount: amount,
                budgetId: Number(budgetId),
                paymentMethod: paymentMethod,
                createdAt: new Date().toISOString(),
            }).returning({ insertedId: Expenses.id });

            if (result) {
                toast.success("Expense Added Successfully");
                setName('');
                setAmount('');
                setPaymentMethod('UPI');
                refreshData && refreshData();
            }
        } catch (error) {
            console.error("Error adding expense:", error);
            toast.error("Failed to add expense");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='border p-5 rounded-lg'>
            <h2 className='text-lg font-bold mb-3'>Add Expense</h2>
            <div className='mt-2'>
                <h2 className='text-black font-medium my-1'>Expense Name</h2>
                <Input
                    placeholder="e.g. Groceries"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
            </div>
            <div className='mt-2'>
                <h2 className='text-black font-medium my-1'>Expense Amount</h2>
                <Input
                    placeholder="e.g. 100"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                />
            </div>
            <div className='mt-2'>
                <h2 className='text-black font-medium my-1'>Payment Method</h2>
                <select 
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className='w-full border rounded-md p-2 text-sm bg-white cursor-pointer outline-none focus:border-blue-600'
                >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Net Banking">Net Banking</option>
                </select>
            </div>
            <Button 
                onClick={() => addNewExpenses()}
                disabled={!(name && amount) || loading}
                className='mt-4 bg-blue-700 w-full hover:bg-blue-800'
            >
                {loading ? <Loader2 className='animate-spin' /> : "Add New Expense"}
            </Button>
        </div>
    )
}

export default AddExpense
