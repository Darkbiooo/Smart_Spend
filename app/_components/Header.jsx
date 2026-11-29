'use client';
import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { UserButton, useUser } from '@clerk/nextjs'

function Header() {
  const {user,isSignedIn} = useUser();
  return (
    <div className='px-5 py-2.5 flex justify-between items-center border-b bg-white shadow-xs'>
      <Link href='/' className='flex items-center'>
        <Image
          src='/Designer.png'
          alt='SmartSpend logo'
          width={280}
          height={160}
          priority
          className='h-20 w-auto object-contain'
        />
      </Link>
      {isSignedIn ? 
        <UserButton/> : 
        <Link href="/sign-in">
          <Button>Get Started</Button>
        </Link>
      }
    </div>
  )
}

export default Header