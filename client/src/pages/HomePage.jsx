import React, {useContext, useState} from 'react'
import Sidebar from '../components/Sidebar'
import ChatContainer from '../components/ChatContainer'
import RightSidebar from '../components/RightSidebar'
import { ChatContext } from '../../context/ChatContext'

const HomePage = () => {

  const {selectedUser} = useContext(ChatContext)
  const [showList, setShowList] = useState(true)
  const listVisible = showList || !selectedUser

  return (
    <div className='w-full h-dvh sm:p-5 lg:px-[9%] lg:py-8'>
      <div className={`h-full grid grid-cols-1 relative overflow-hidden backdrop-blur-2xl bg-[#0f0c1f]/50 sm:rounded-3xl sm:border sm:border-violet-400/30 sm:shadow-[0_0_60px_rgba(139,92,246,0.35)] ${!selectedUser ? 'md:grid-cols-2' : listVisible ? 'md:grid-cols-[1fr_1.5fr_1fr] xl:grid-cols-[1fr_2fr_1fr]' : 'md:grid-cols-[2.5fr_1fr]'}`}>
        {listVisible && <Sidebar />}
        <div className={`relative grid grid-rows-[100%] min-h-0 min-w-0 md:border-x md:border-white/10 ${!selectedUser ? 'max-md:hidden' : ''}`}>
          <ChatContainer />
          {selectedUser && (
            <button type='button' onClick={() => setShowList(!showList)} className='max-md:hidden absolute left-0 top-1/2 z-10 px-1.5 py-5 rounded-r-xl bg-violet-600/60 hover:bg-violet-500 text-white cursor-pointer'>
              {showList ? '‹' : '›'}
            </button>
          )}
        </div>
        <RightSidebar />
      </div>
    </div>
  )
}

export default HomePage