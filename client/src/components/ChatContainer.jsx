import React, { useContext, useEffect, useRef, useState } from 'react'
import assets from '../assets/assets'
import { formatMessageTime } from '../lib/utils'
import { ChatContext } from '../../context/ChatContext'
import { AuthContext } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import EmojiPicker from 'emoji-picker-react'
import ReminderModal from './ReminderModal'
import ReminderList from './ReminderList'

const ChatContainer = () => {

  const { messages, selectedUser, setSelectedUser, sendMessage, getMessages, deleteMessage } = useContext(ChatContext)
  const { authUser, onlineUsers, socket, axios } = useContext(AuthContext)

  const [typingId, setTypingId] = useState(null)
  const typingTimer = useRef(null)
  const [lastSeenMap, setLastSeenMap] = useState({})
  const scrollEnd = useRef()
  const [input, setInput] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [reminderFor, setReminderFor] = useState(null)
  const [showReminders, setShowReminders] = useState(false)

  useEffect(() => {
    if (!socket) return
    const onTyping = ({ from }) => {
      setTypingId(from)
      clearTimeout(typingTimer.current)
      typingTimer.current = setTimeout(() => setTypingId(null), 1500)
    }
    socket.on("typing", onTyping)
    return () => socket.off("typing", onTyping)
  }, [socket])

  useEffect(() => {
    if (!socket) return
    const onLastSeen = ({ userId, lastSeen }) =>
      setLastSeenMap((prev) => ({ ...prev, [userId]: lastSeen }))
    socket.on("lastSeen", onLastSeen)
    return () => socket.off("lastSeen", onLastSeen)
  }, [socket])

  // Save reminder on the server
  const saveReminder = async (messageId, remindAt) => {
    try {
      const { data } = await axios.post("/api/messages/reminder", { messageId, remindAt })
      if (!data.success) throw new Error(data.message)
      toast.success(data.message)
    } catch (error) {
      toast.error(error.message)
      throw error // keeps the popup open
    }
  }

  // Handle reminder menu
  const handleReminder = (messageId, choice) => {
    if (choice === "custom") return setReminderFor(messageId)

    const time = new Date()
    if (choice === "10m") time.setMinutes(time.getMinutes() + 10)
    if (choice === "1h") time.setHours(time.getHours() + 1)
    if (choice === "tomorrow") {
      time.setDate(time.getDate() + 1)
      time.setHours(9, 0, 0, 0)
    }
    saveReminder(messageId, time).catch(() => {}) // error already shown
  }

  // Handle sending a message
  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (input.trim() === "") return null
    await sendMessage({ text: input.trim() })
    setInput("")
  }

  // Handle sending an image
  const handleSendImage = async (e) => {
    const file = e.target.files[0]
    if (!file || !file.type.startsWith("image/")) {
      toast.error("select an image file")
      return
    }
    const reader = new FileReader()
    reader.onloadend = async () => {
      await sendMessage({ image: reader.result })
      e.target.value = ""
    }
    reader.readAsDataURL(file)
  }

  useEffect(() => {
    if (selectedUser) getMessages(selectedUser._id)
  }, [selectedUser])

  useEffect(() => {
    if (scrollEnd.current && messages) {
      scrollEnd.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  return selectedUser ? (
    <div className='h-full overflow-scroll relative backdrop-blur-lg'>
      {/* ------- header ------- */}
      <div className='flex items-center gap-3 py-3 mx-4 border-b border-stone-500'>
        <img src={selectedUser.profilePic || assets.avatar_icon} alt="" className="w-8 rounded-full" />
        <p className='flex-1 text-lg text-white flex items-center gap-2'>
          {selectedUser.fullName}
          {onlineUsers.includes(selectedUser._id) && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
          {typingId === selectedUser._id && <span className='text-xs text-gray-400'>typing...</span>}
          {!onlineUsers.includes(selectedUser._id) && (lastSeenMap[selectedUser._id] || selectedUser.lastSeen) && (
            <span className="text-xs text-gray-400">
              last seen {new Date(lastSeenMap[selectedUser._id] || selectedUser.lastSeen).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
        </p>
        <button type='button' onClick={() => setShowReminders(true)} title='My reminders' aria-label='My reminders' className='text-xl cursor-pointer'>⏰</button>
        <img onClick={() => setSelectedUser(null)} src={assets.arrow_icon} alt="" className='md:hidden max-w-7' />
      </div>

      {/* ------- chat area ------- */}
      <div className='flex flex-col h-[calc(100%-120px)] overflow-y-scroll p-3 pb-6'>
        {messages.map((msg, index) => (
          <div key={index} className={`msg-row flex items-end gap-2 justify-end ${msg.senderId !== authUser._id && 'flex-row-reverse'}`}>

            {/* Reminder, only on received messages */}
            {msg.senderId !== authUser._id && (
              <select value="" onChange={(e) => handleReminder(msg._id, e.target.value)} className="mb-8 w-10 bg-transparent text-sm text-gray-400 cursor-pointer outline-none">
                <option value="" disabled className="bg-gray-800">⏰</option>
                <option value="10m" className="bg-gray-800">10 min</option>
                <option value="1h" className="bg-gray-800">1 hour</option>
                <option value="tomorrow" className="bg-gray-800">Tomorrow, 9 AM</option>
                <option value="custom" className="bg-gray-800">Custom</option>
              </select>
            )}

            {/* Delete option, only for the sender */}
            {msg.senderId === authUser._id && (
              <button type="button" onClick={() => window.confirm("Delete this message?") && deleteMessage(msg._id)} className="mb-8 text-xs text-gray-500 hover:text-red-400 cursor-pointer">
                delete
              </button>
            )}

            {msg.image ? (
              <img src={msg.image} alt="" className='max-w-[230px] border border-gray-700 rounded-lg overflow-hidden mb-8' />
            ) : (
              <p className={`p-2 max-w-[200px] md:text-sm font-light rounded-lg mb-8 break-all bg-violet-500/30 text-white ${msg.senderId === authUser._id ? 'rounded-br-none' : 'rounded-bl-none'}`}>{msg.text}</p>
            )}
            <div className="text-center text-xs">
              <img src={msg.senderId === authUser._id ? authUser?.profilePic || assets.avatar_icon : selectedUser?.profilePic || assets.avatar_icon} alt="" className='w-7 rounded-full' />
              <p className='text-gray-500'>{formatMessageTime(msg.createdAt)}</p>
            </div>
          </div>
        ))}
        <div ref={scrollEnd}></div>
      </div>
      {typingId === selectedUser._id && (
        <p className="absolute bottom-16 left-4 text-xs text-gray-400">typing...</p>
      )}

      {/* ------- reminder picker ------- */}
      {reminderFor && (
        <ReminderModal
          onClose={() => setReminderFor(null)}
          onSave={(time) => saveReminder(reminderFor, time)}
        />
      )}

      {showReminders && <ReminderList onClose={() => setShowReminders(false)} />}

      {/* ------- bottom area ------- */}
      <div className='absolute bottom-0 left-0 right-0 flex items-center gap-3 p-3'>
        <div className='flex-1 flex items-center bg-gray-100/12 px-3 rounded-full'>
          <div className='relative'>
            <button type='button' onClick={() => setShowEmoji(!showEmoji)} className='text-xl cursor-pointer'>😊</button>
            {showEmoji && (
              <div className='absolute bottom-12 left-0 z-20'>
                <EmojiPicker theme='dark' width={300} height={350} onEmojiClick={(emoji) => setInput((prev) => prev + emoji.emoji)} />
              </div>
            )}
          </div>
          <input onChange={(e) => { setInput(e.target.value); socket?.emit("typing", { to: selectedUser._id }) }} value={input}
            onKeyDown={(e) => e.key === "Enter" ? handleSendMessage(e) : null} type="text" placeholder="Send a message"
            className='flex-1 text-sm p-3 border-none rounded-lg outline-none text-white placeholder-gray-400' />
          <input onChange={handleSendImage} type="file" id='image' accept='image/png, image/jpeg' hidden />
          <label htmlFor="image">
            <img src={assets.gallery_icon} alt="" className="w-5 mr-2 cursor-pointer" />
          </label>
        </div>
        <img onClick={handleSendMessage} src={assets.send_button} alt="" className="w-7 cursor-pointer" />
      </div>
    </div>
  ) : (
    <div className='flex flex-col items-center justify-center gap-2 text-gray-500 bg-white/10 max-md:hidden'>
      <img src={assets.logo_icon} className='max-w-16' alt="" />
      <p className='text-lg font-medium text-white'>Chat anytime,anywhere</p>
    </div>
  )
}

export default ChatContainer