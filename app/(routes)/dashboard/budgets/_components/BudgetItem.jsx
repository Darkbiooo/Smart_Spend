import Link from 'next/link';
import React from 'react';
import { AlertTriangle, AlertCircle } from 'lucide-react';

function BudgetItem({ budget }) {
    if (!budget) return null;

    const amount = Number(budget.amount || 0);
    const totalSpend = Number(budget.totalSpend || 0);
    const rawPerc = amount > 0 ? (totalSpend / amount) * 100 : 0;
    const clampedPerc = Math.min(Math.max(rawPerc, 0), 100);
    const remaining = amount - totalSpend;

    const isExceeded = amount > 0 && rawPerc >= 100;
    const isNearLimit = amount > 0 && rawPerc >= 80 && rawPerc < 100;

    const barColor = isExceeded
        ? 'bg-red-600'
        : isNearLimit
            ? 'bg-amber-500'
            : 'bg-blue-700';

    const borderClass = isExceeded
        ? 'border-red-300 bg-red-50/30'
        : isNearLimit
            ? 'border-amber-300 bg-amber-50/30'
            : 'border-slate-200';

    return (
        <Link
            href={`/dashboard/expenses/${budget?.id}`}
            className={`p-5 border rounded-2xl hover:shadow-md cursor-pointer h-[178px] flex flex-col justify-between transition-all ${borderClass}`}
        >
            <div className='flex gap-2 items-center justify-between'>
                <div className='flex gap-2 items-center'>
                    <h2 className='text-2xl p-3 px-4 bg-slate-100 rounded-full'>{budget?.icon}</h2>
                    <div>
                        <div className='flex items-center gap-1.5 flex-wrap'>
                            <h2 className='font-bold'>{budget.name}</h2>
                            {isExceeded && (
                                <span className='inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700'>
                                    <AlertCircle className='w-3 h-3' />
                                    Over Budget
                                </span>
                            )}
                            {isNearLimit && (
                                <span className='inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800'>
                                    <AlertTriangle className='w-3 h-3' />
                                    {Math.round(rawPerc)}% Used
                                </span>
                            )}
                        </div>
                        <h2 className='text-sm text-slate-400'>{budget.totalItem || 0} Item</h2>
                    </div>
                </div>
                <h2 className='font-bold text-blue-700 text-lg'>₹{amount.toLocaleString('en-IN')}</h2>
            </div>

            <div className='mt-4'>
                <div className='flex justify-between mb-2'>
                    <h2 className='text-xs text-slate-500'>
                        ₹{totalSpend.toLocaleString('en-IN')} Spend
                    </h2>
                    <h2 className={`text-xs font-medium ${isExceeded ? 'text-red-600' : isNearLimit ? 'text-amber-700' : 'text-slate-500'}`}>
                        {remaining < 0
                            ? `₹${Math.abs(remaining).toLocaleString('en-IN')} Over`
                            : `₹${remaining.toLocaleString('en-IN')} Remaining`}
                    </h2>
                </div>
                <div className='w-full bg-slate-200 h-2 rounded-full overflow-hidden'>
                    <div
                        className={`${barColor} h-2 rounded-full transition-all duration-300`}
                        style={{ width: `${clampedPerc}%` }}
                    />
                </div>
            </div>
        </Link>
    );
}

export default BudgetItem;
