import { UserButton } from '@clerk/nextjs'
import { Menu } from 'lucide-react'
import React from 'react'

function DashboardHeader({ onMenuClick }) {
  return (
    <div className='p-5 shadow-sm border-b flex justify-between items-center'>
        <div className='flex items-center gap-3'>
            <button
              type="button"
              onClick={onMenuClick}
              aria-label="Open navigation menu"
              className='md:hidden p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer transition-colors'
            >
              <Menu className='w-5 h-5' />
            </button>
        </div>
        <div>
            <UserButton/>
        </div>
    </div>
  )
}

export default DashboardHeader