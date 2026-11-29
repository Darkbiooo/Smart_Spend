import React from 'react'
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

function BarChartDashboard({ budgetList }) {
  const formattedData = budgetList?.map(item => {
    const totalSpend = Number(item.totalSpend || 0);
    const amount = Number(item.amount || 0);
    return {
      ...item,
      totalSpend,
      remaining: Math.max(0, amount - totalSpend)
    };
  });

  return (
    <div className='border rounded-lg p-5'>
      <h2 className='font-bold text-lg mb-3'>Activity</h2>
      <ResponsiveContainer width={'100%'} height={300}>
        <BarChart
          data={formattedData}
          margin={{
            top: 7,
          }}
        >
          <XAxis dataKey='name' />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey='totalSpend' stackId="a" fill='#4845d2' name="Total Spend" />
          <Bar dataKey='remaining' stackId="a" fill='#C3C2FF' name="Remaining Budget" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default BarChartDashboard
