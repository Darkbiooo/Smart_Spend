"use client"
import React, { useState, useRef, useEffect } from 'react'
import { Bot, X, Send, Sparkles, User, Zap } from 'lucide-react'

function AiChatAssistant({ budgetList = [], expenseList = [], incomeList = [] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "👋 Hi! I'm your SmartSpend AI Assistant powered by Gemini. Ask me anything about your spending, budgets, or savings!"
    }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen) scrollToBottom()
  }, [messages, isOpen])

  const suggestedQuestions = [
    "How much have I spent so far?",
    "What is my remaining balance?",
    "Which budget has highest spending?",
    "Give me a savings tip"
  ]

  const buildContext = () => {
    const totalSpend = expenseList.reduce((acc, curr) => acc + Number(curr.amount || 0), 0)
    const totalBudget = budgetList.reduce((acc, curr) => acc + Number(curr.amount || 0), 0)
    const totalIncome = incomeList.reduce((acc, curr) => acc + Number(curr.amount || 0), 0)
    const sortedBudgets = [...budgetList].sort((a, b) => Number(b.totalSpend || 0) - Number(a.totalSpend || 0))
    const topBudget = sortedBudgets[0]?.name || 'N/A'

    const budgetDetails = budgetList.map(b =>
      `${b.name}: Allocated ₹${Number(b.amount || 0).toLocaleString('en-IN')}, Spent ₹${Number(b.totalSpend || 0).toLocaleString('en-IN')}`
    ).join(' | ')

    return {
      totalBudgets: budgetList.length,
      totalBudget,
      totalSpend,
      totalIncome,
      topBudget,
      budgetDetails
    }
  }

  const handleSend = async (userText) => {
    const textToSend = userText || input
    if (!textToSend.trim()) return

    const newMsg = { id: Date.now(), sender: 'user', text: textToSend }
    setMessages(prev => [...prev, newMsg])
    setInput('')
    setIsTyping(true)

    try {
      const context = buildContext()

      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend, context })
      })

      const json = await res.json()

      const reply = json.success
        ? json.reply
        : "Sorry, I couldn't process that right now. Please check your Gemini API key or try again."

      setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', text: reply }])
    } catch (err) {
      console.error("AI Chat Error:", err)
      setMessages(prev => [
        ...prev,
        { id: Date.now() + 1, sender: 'bot', text: "⚠️ Connection error. Please check your internet and Gemini API key." }
      ])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className='fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-full shadow-xl hover:shadow-2xl hover:scale-105 transition-all cursor-pointer'
        >
          <Zap className='w-5 h-5' />
          <span>Ask SmartSpend AI</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className='fixed bottom-6 right-6 z-50 w-96 max-w-[92vw] h-[520px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200'>
          {/* Header */}
          <div className='p-4 bg-gradient-to-r from-blue-700 to-indigo-700 text-white flex items-center justify-between'>
            <div className='flex items-center gap-2.5'>
              <div className='p-2 bg-white/20 rounded-full backdrop-blur-xs'>
                <Bot className='w-5 h-5 text-white' />
              </div>
              <div>
                <h3 className='font-bold text-sm flex items-center gap-1.5'>
                  SmartSpend AI
                  <span className='text-[9px] bg-white/20 px-1.5 py-0.5 rounded-full font-normal flex items-center gap-1'>
                    <Sparkles className='w-2.5 h-2.5' />Gemini
                  </span>
                </h3>
                <p className='text-[11px] text-blue-100 flex items-center gap-1'>
                  <span className='w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse'></span>
                  Online • Powered by Gemini 4 Hydrogen
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className='text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer'
            >
              <X className='w-5 h-5' />
            </button>
          </div>

          {/* Messages Area */}
          <div className='flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50 text-sm'>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'bot' && (
                  <div className='w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 text-xs font-bold'>
                    🤖
                  </div>
                )}
                <div
                  className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-2xs'
                  }`}
                >
                  <p className='whitespace-pre-line'>{msg.text}</p>
                </div>
                {msg.sender === 'user' && (
                  <div className='w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 text-xs font-bold'>
                    <User className='w-4 h-4' />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className='flex gap-2 items-center text-xs text-slate-400 pl-9'>
                <span className='flex gap-1'>
                  <span className='w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce' style={{ animationDelay: '0ms' }}></span>
                  <span className='w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce' style={{ animationDelay: '150ms' }}></span>
                  <span className='w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce' style={{ animationDelay: '300ms' }}></span>
                </span>
                <span>Gemini is thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions Chips */}
          <div className='p-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto text-[11px] no-scrollbar'>
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(q)}
                className='whitespace-nowrap px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 rounded-full text-slate-600 transition-colors shrink-0 cursor-pointer'
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend() }}
            className='p-3 bg-white border-t border-slate-200 flex gap-2 items-center'
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your spending or budgets..."
              className='flex-1 text-xs px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50'
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className='p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl disabled:opacity-40 transition-colors cursor-pointer shrink-0'
            >
              <Send className='w-4 h-4' />
            </button>
          </form>
        </div>
      )}
    </>
  )
}

export default AiChatAssistant
