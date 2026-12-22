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
    <div className='border w-full h-screen sm:px-[15%] sm:py-[5%]'>
  <div className={`backdrop-blur-xl border-2 border-gray-600 rounded-2xl overflow-hidden h-[100%] grid grid-cols-1 relative ${!selectedUser ? 'md:grid-cols-2' : listVisible ? 'md:grid-cols-[1fr_1.5fr_1fr] xl:grid-cols-[1fr_2fr_1fr]' : 'md:grid-cols-[2.5fr_1fr]'}`}>
    {listVisible && <Sidebar />}
    <div className={`relative grid grid-rows-[100%] min-h-0 min-w-0 ${!selectedUser ? 'max-md:hidden' : ''}`}>
      <ChatContainer />
      {selectedUser && (
        <button onClick={() => setShowList(!showList)} className='max-md:hidden absolute left-0 top-1/2 z-10 px-2 py-4 rounded-r-lg bg-violet-500/50 text-white cursor-pointer'>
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