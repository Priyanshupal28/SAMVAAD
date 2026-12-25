import React, { useContext, useEffect, useState } from 'react'
import assets from '../assets/assets'
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ChatContext } from '../../context/ChatContext';

const Sidebar = () => {

  const { getUsers, users, selectedUser, setSelectedUser, unseenMessages, setUnseenMessages } = useContext(ChatContext);
  const { logout, onlineUsers } = useContext(AuthContext)

  const [input, setInput] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate();

  const filteredUsers = input ? users.filter((user) => user.fullName.toLowerCase().includes(input.toLowerCase())) : users;

  useEffect(() => {
    getUsers();
  }, [onlineUsers])

  return (
    <div className={`bg-white/5 h-full min-h-0 p-4 overflow-y-scroll text-white ${selectedUser ? "max-md:hidden" : ''}`}>
      <div className='flex justify-between items-center'>
        <img src={assets.logo} alt="logo" className='max-w-36' />
        <div className="relative py-2">
          <img onClick={() => setMenuOpen(!menuOpen)} src={assets.menu_icon} alt="Menu" className='max-h-5 cursor-pointer' />
          {menuOpen && (
            <div className='absolute top-full right-0 z-20 w-36 p-2 rounded-xl bg-[#1e1b36] border border-violet-500/40 shadow-xl text-sm'>
              <p onClick={() => navigate('/profile')} className='px-3 py-2 rounded-lg hover:bg-white/10 cursor-pointer'>Edit Profile</p>
              <p onClick={() => logout()} className='px-3 py-2 rounded-lg hover:bg-red-500/20 cursor-pointer'>Logout</p>
            </div>
          )}
        </div>
      </div>

      <div className='mt-4 px-3 py-2 rounded-xl text-xs text-violet-200 bg-gradient-to-r from-violet-600/30 to-indigo-600/20 border border-violet-400/30'>
        ⏰ Never forget to reply. Set a reminder on any received message.
      </div>

      <div className='bg-white/10 border border-white/10 focus-within:border-violet-400 rounded-full flex items-center gap-2 py-3 px-4 my-4'>
        <img src={assets.search_icon} alt="Search" className='w-3' />
        <input onChange={(e) => setInput(e.target.value)} value={input} type="text" placeholder='Search user...' className='bg-transparent border-none outline-none text-white text-xs placeholder-gray-400 flex-1' />
      </div>

      <div className='flex flex-col gap-1'>
        {filteredUsers.map((user) => (
          <div key={user._id} onClick={() => { setSelectedUser(user); setUnseenMessages(prev => ({ ...prev, [user._id]: 0 })) }}
            className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer border transition ${selectedUser?._id === user._id ? 'bg-violet-500/25 border-violet-400/40' : 'border-transparent hover:bg-white/10'}`}>
            <div className='relative shrink-0'>
              <img src={user.profilePic || assets.avatar_icon} alt="" className='w-10 h-10 object-cover rounded-full' />
              {onlineUsers.includes(user._id) && <span className='absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-[#1e1b36]'></span>}
            </div>
            <div className='flex-1 min-w-0'>
              <p className='truncate text-sm'>{user.fullName}</p>
              <p className={`text-xs ${onlineUsers.includes(user._id) ? 'text-green-400' : 'text-gray-400'}`}>{onlineUsers.includes(user._id) ? 'Online' : 'Offline'}</p>
            </div>
            {unseenMessages[user._id] > 0 && <span className='text-xs min-w-5 h-5 px-1 flex justify-center items-center rounded-full bg-violet-500'>{unseenMessages[user._id]}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Sidebar