import React, { useContext, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { AuthContext } from '../../context/AuthContext'

const ReminderList = ({ onClose }) => {
  const { axios } = useContext(AuthContext)
  const [reminders, setReminders] = useState(null) // null = loading

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get("/api/messages/reminder")
        if (!data.success) throw new Error(data.message)
        setReminders(data.reminders)
      } catch (error) {
        toast.error(error.message)
        onClose()
      }
    }
    load()
  }, [])

  const cancel = async (id) => {
    try {
      const { data } = await axios.delete(`/api/messages/reminder/${id}`)
      if (!data.success) throw new Error(data.message)
      setReminders((prev) => prev.filter((r) => r._id !== id))
      toast.success(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div onClick={onClose} className='absolute inset-0 z-30 flex items-center justify-center bg-black/60 p-4'>
      <div onClick={(e) => e.stopPropagation()} className='w-full max-w-sm max-h-[70%] overflow-y-auto p-4 rounded-lg bg-gray-800 text-white'>
        <div className='flex justify-between mb-3'>
          <p className='font-medium'>My reminders</p>
          <button type='button' onClick={onClose} className='cursor-pointer text-gray-400'>Close</button>
        </div>

        {reminders === null && <p className='text-sm text-gray-400'>Loading...</p>}
        {reminders?.length === 0 && <p className='text-sm text-gray-400'>No pending reminders.</p>}

        {reminders?.map((r) => (
          <div key={r._id} className='flex items-center gap-3 py-2 border-t border-gray-700'>
            <div className='flex-1 min-w-0'>
              <p className='text-sm truncate'>{r.messageId?.text || (r.messageId?.image ? "Image" : "Deleted message")}</p>
              <p className='text-xs text-gray-400'>{new Date(r.remindAt).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</p>
            </div>
            <button type='button' onClick={() => cancel(r._id)} className='text-sm text-red-400 cursor-pointer'>Cancel</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ReminderList