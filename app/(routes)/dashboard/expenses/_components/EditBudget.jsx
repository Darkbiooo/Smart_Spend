"use client"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input';
import { PenBox } from 'lucide-react'
import React, { useEffect, useState } from 'react'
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
import EmojiPicker from 'emoji-picker-react';
import { db } from '@/utils/dbConfig';
import { Budgets } from '@/utils/schema';
import { eq } from 'drizzle-orm';
import { toast } from 'sonner';

function EditBudget({ budgetInfo, refreshData }) {
  const [emojiIcon, setEmojiIcon] = useState(budgetInfo?.icon || "😊");
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false);
  const [name, setName] = useState(budgetInfo?.name || "");
  const [amount, setAmount] = useState(budgetInfo?.amount || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (budgetInfo) {
      setEmojiIcon(budgetInfo?.icon || "😊");
      setName(budgetInfo?.name || "");
      setAmount(budgetInfo?.amount || "");
    }
  }, [budgetInfo]);

  const onUpdateBudget = async () => {
    if (!budgetInfo?.id) return;
    setLoading(true);
    try {
      const result = await db.update(Budgets).set({
        name: name,
        amount: amount,
        icon: emojiIcon,
      }).where(eq(Budgets.id, budgetInfo.id))
        .returning();

      if (result) {
        refreshData && refreshData();
        toast.success('Budget Updated Successfully!');
      }
    } catch (error) {
      console.error("Error updating budget:", error);
      toast.error('Failed to update budget');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Dialog>
        <DialogTrigger asChild>
          <Button className="flex gap-2"> <PenBox /> Edit</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Budget</DialogTitle>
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
                  <h2 className='text-black font-medium my-1'>Budget Name</h2>
                  <Input
                    placeholder="e.g. Home Decor"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className='mt-2'>
                  <h2 className='text-black font-medium my-1'>Budget Amount</h2>
                  <Input
                    type="number"
                    placeholder="e.g. 5000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>

              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-start">
            <DialogClose render={<Button
              disabled={!(name && amount) || loading}
              onClick={() => onUpdateBudget()}
              className='mt-5 w-full bg-blue-700 hover:bg-blue-800'
            >
              {loading ? 'Updating...' : 'Update Budget'}
            </Button>} />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default EditBudget
