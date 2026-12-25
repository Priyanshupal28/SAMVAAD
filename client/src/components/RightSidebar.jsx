import React, { useContext } from 'react'
import assets from '../assets/assets'
import { ChatContext } from '../../context/ChatContext'
import { AuthContext } from '../../context/AuthContext'

const RightSidebar = () => {

  const { selectedUser, messages } = useContext(ChatContext)
  const { logout, onlineUsers } = useContext(AuthContext)

  if (!selectedUser) return null

  const msgImages = messages.filter((msg) => msg.image).map((msg) => msg.image)
  const isOnline = onlineUsers.includes(selectedUser._id)

  return (
    <div className='max-md:hidden flex flex-col gap-4 h-full min-h-0 p-5 overflow-y-scroll bg-white/5 text-white'>
      <div className='flex flex-col items-center gap-2 pt-6 text-center'>
        <img src={selectedUser.profilePic || assets.avatar_icon} alt="" className='w-24 h-24 object-cover rounded-full ring-4 ring-violet-500/50 shadow-lg shadow-violet-500/30' />
        <h1 className='text-xl font-semibold break-words'>{selectedUser.fullName}</h1>
        <span className={`px-3 py-1 rounded-full text-xs ${isOnline ? 'bg-green-500/20 text-green-300' : 'bg-white/10 text-gray-400'}`}>
          {isOnline ? 'Online' : 'Offline'}
        </span>
        <p className='text-xs text-gray-300'>{selectedUser.bio}</p>
      </div>

      <div className='p-3 rounded-xl text-xs text-violet-200 bg-violet-500/20 border border-violet-400/30'>
        ⏰ Busy right now? Tap the clock beside a message to reply later.
      </div>

      <div className='text-xs'>
        <p className='mb-2 text-gray-400'>Media ({msgImages.length})</p>
        {msgImages.length === 0 && <p className='text-gray-500'>No photos shared yet.</p>}
        <div className='grid grid-cols-2 gap-2'>
          {msgImages.map((url, index) => (
            <img key={index} src={url} alt="" onClick={() => window.open(url)} className='w-full aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80' />
          ))}
        </div>
      </div>

      <button type='button' onClick={() => logout()} className='mt-auto shrink-0 py-2 rounded-full text-sm bg-gradient-to-r from-purple-400 to-violet-600 hover:opacity-90 cursor-pointer'>
        Logout
      </button>
    </div>
  )
}

export default RightSidebar