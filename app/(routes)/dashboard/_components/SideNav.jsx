'use client';
import React, { useEffect } from 'react'
import Image from 'next/image'
import { BarChart3, CircleDollarSign, LayoutGrid, PiggyBank, ReceiptText, ShieldCheck } from 'lucide-react'
import { UserButton } from '@clerk/nextjs'
import { usePathname } from 'next/navigation'
import Link from 'next/link'

function SideNav() {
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
        <div className='h-screen p-5 border shadow-sm'>
            <Image src={'/logo.svg'}
                alt='logo'
                width={160}
                height={100}
            />
            <div className='mt-5'>
                {menuList.map((menu, index) => (
                    <Link href={menu.path} key={menu.id || index}>
                        <h2 className={`flex gap-2 mb-2 items-center text-gray-500 font-medium p-4 cursor-pointer rounded-md hover:text-primary hover:bg-blue-100 ${path == menu.path && 'bg-blue-100 text-primary'}`}>
                            <menu.icon />
                            {menu.name}
                        </h2>
                    </Link>
                ))}
            </div>
            <div className='fixed bottom-10 p-5 flex gap-2 items-center'>
                <UserButton />
                Profile
            </div>
        </div>
    )
}

export default SideNav
