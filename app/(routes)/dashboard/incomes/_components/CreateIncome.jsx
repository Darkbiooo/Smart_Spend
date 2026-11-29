"use client"
import React, { useState } from 'react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import EmojiPicker from 'emoji-picker-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useUser } from '@clerk/nextjs'
import { toast } from 'sonner'
import { db } from '@/utils/dbConfig'
import { Incomes } from '@/utils/schema'

function CreateIncome({ refreshData }) {
  const [emojiIcon, setEmojiIcon] = useState("💰");
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useUser();

  const onCreateIncome = async () => {
    const userEmail = user?.primaryEmailAddress?.emailAddress;
    if (!userEmail) {
      toast.error("User email not found. Please log in.");
      return;
    }

    try {
      setLoading(true);
      const result = await db.insert(Incomes).values({
        name,
        amount,
        icon: emojiIcon,
        createdBy: userEmail,
        createdAt: new Date().toISOString()
      }).returning({ insertedId: Incomes.id });

      if (result) {
        toast.success("New Income Added Successfully!");
        setName("");
        setAmount("");
        refreshData && refreshData();
      }
    } catch (error) {
      console.error("Error creating income:", error);
      toast.error("Failed to add income");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className='bg-slate-100 p-10 rounded-2xl items-center flex flex-col justify-center border-2 border-dashed border-slate-300 cursor-pointer hover:shadow-md h-[170px] w-full'>
          <h2 className='text-3xl text-green-700'>+</h2>
          <h2 className='font-semibold text-slate-700'>Add New Income</h2>
        </div>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Income</DialogTitle>
          <DialogDescription>
            <div className='mt-5'>
                <Button variant="outline"
                  className="text-lg"
                  onClick={() => setOpenEmojiPicker(!openEmojiPicker)}
                >{emojiIcon}</Button>
                <div className='absolute z-20'>
                  {<EmojiPicker open={openEmojiPicker} onEmojiClick={(e) => { setEmojiIcon(e.emoji); setOpenEmojiPicker(false) }} />}
                </div>
                <div className='mt-2'>
                  <h2 className='text-black font-medium my-1'>Income Source Name</h2>
                  <Input 
                    placeholder="e.g. Salary, Freelancing"
                    value={name}
                    onChange={(e)=>setName(e.target.value)} 
                  />
                </div>
                <div className='mt-2'>
                  <h2 className='text-black font-medium my-1'>Amount</h2>
                  <Input 
                    type="number"
                    placeholder="e.g. 50000"
                    value={amount}
                    onChange={(e)=>setAmount(e.target.value)} 
                  />
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-start">
            <DialogClose render={<Button 
                  disabled={!(name && amount) || loading}
                  onClick={()=>onCreateIncome()}
                  className='mt-5 w-full bg-green-700 hover:bg-green-800 text-white'
                >
                  {loading ? 'Adding...' : 'Add Income'}
                </Button>} />
          </DialogFooter>
        </DialogContent>
      </Dialog>
  )
}

export default CreateIncome
