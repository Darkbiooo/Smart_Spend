"use client"
import React, { useEffect, useState } from 'react'
import SideNav from './_components/SideNav'
import DashboardHeader from './_components/DashboardHeader'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { getUserBudgets } from '@/utils/actions'
import { X } from 'lucide-react'

function DashboardLayout({children}) {
    const {user}=useUser();
    const router = useRouter();
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    useEffect(()=>{
        user && checkUserBudgets();
    },[user])
  const checkUserBudgets=async()=>{
    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      console.log("Fetching budgets for user:", email);
      const result = await getUserBudgets(email);
      console.log("Budgets result:", result);

      if(result?.length == 0){
        router.replace('/dashboard/budgets')
      }
    } catch (error) {
      console.error("Database query error:", error);
    }
  }
  return (
    <div>
        {/* Desktop Sidebar */}
        <div className='fixed md:w-64 hidden md:block'>
            <SideNav/>
        </div>

        {/* Mobile Drawer Sidebar */}
        {mobileNavOpen && (
          <div className='fixed inset-0 z-50 md:hidden flex'>
            <div
              className='fixed inset-0 bg-black/40'
              onClick={() => setMobileNavOpen(false)}
            />
            <div className='relative z-10 w-64 bg-white h-full shadow-xl'>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className='absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer'
              >
                <X className='w-5 h-5' />
              </button>
              <SideNav onLinkClick={() => setMobileNavOpen(false)} />
            </div>
          </div>
        )}

        <div className='md:ml-64'>
            <DashboardHeader onMenuClick={() => setMobileNavOpen(true)}/>
            {children}
        </div>
    </div>
  )
}

export default DashboardLayout