'use client';
import React, { useEffect } from 'react'
import Image from 'next/image'
import { BarChart3, CircleDollarSign, LayoutGrid, PiggyBank, ReceiptText, ShieldCheck } from 'lucide-react'
import { UserButton } from '@clerk/nextjs'
import { usePathname } from 'next/navigation'
import Link from 'next/link'

function SideNav({ onLinkClick }) {
    const menuList = [
        {
            id: 1,
            name: 'Dashboard',
            icon: LayoutGrid,
            path: '/dashboard'
        },
        {
            id: 2,
            name: 'Budgets',
            icon: PiggyBank,
            path: '/dashboard/budgets'
        },
        {
            id: 3,
            name: 'Expenses',
            icon: ReceiptText,
            path: '/dashboard/expenses'
        },
        {
            id: 4,
            name: 'Incomes',
            icon: CircleDollarSign,
            path: '/dashboard/incomes'
        },
        {
            id: 5,
            name: 'Analytics',
            icon: BarChart3,
            path: '/dashboard/analytics'
        },
        {
            id: 6,
            name: 'Upgrade',
            icon: ShieldCheck,
            path: '/dashboard/upgrade'
        }
    ]
    const path = usePathname();
    useEffect(() => {
        console.log(path);
    }, [path])
    return (
        <div className='h-screen p-5 border-r bg-white shadow-xs flex flex-col'>
            <Link href='/dashboard' onClick={() => onLinkClick?.()} className='pb-3 border-b border-slate-100 flex items-center'>
                <Image
                    src='/Designer.png'
                    alt='SmartSpend logo'
                    width={260}
                    height={150}
                    priority
                    className='w-full max-w-[210px] h-auto object-contain'
                />
            </Link>
            <div className='mt-4 flex-1 overflow-y-auto'>
                {menuList.map((menu, index) => (
                    <Link href={menu.path} key={menu.id || index} onClick={() => onLinkClick?.()}>
                        <h2 className={`flex gap-2 mb-2 items-center text-gray-500 font-medium p-4 cursor-pointer rounded-md hover:text-primary hover:bg-blue-100 ${path == menu.path && 'bg-blue-100 text-primary'}`}>
                            <menu.icon />
                            {menu.name}
                        </h2>
                    </Link>
                ))}
            </div>
            <div className='pt-4 border-t border-slate-100 px-2 flex gap-2 items-center text-sm font-medium text-gray-600'>
                <UserButton />
                <span>Profile</span>
            </div>
        </div>
    )
}

export default SideNav
