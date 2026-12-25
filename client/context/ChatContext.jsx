import { createContext, useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";
import { playReminderSound } from "../src/components/reminderSound";

export const ChatContext = createContext();

export const ChatProvider = ({ children })=>{

    const [messages, setMessages] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null)
    const [unseenMessages, setUnseenMessages] = useState({});

    const {socket, axios} = useContext(AuthContext);

    // function to get all users for sidebar
    const getUsers = async () =>{
        try {
            const { data } = await axios.get("/api/messages/users");
            if (data.success) {
                setUsers(data.users)
                setUnseenMessages(data.unseenMessages)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // function to get messages for selected user
    const getMessages = async (userId)=>{
        try {
            const { data } = await axios.get(`/api/messages/${userId}`);
            if (data.success){
                setMessages(data.messages)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // function to send messages to selected user
    const sendMessage = async (messageData)=>{
        try {
            const {data} = await axios.post(`/api/messages/send/${selectedUser._id}`, messageData);
            if(data.success){
                setMessages((prevMessages)=>[...prevMessages, data.newMessage])
            }else{
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    // function to subscribe to messages for selected user
    const subscribeToMessages = async () =>{
        if(!socket) return;

        socket.on("newMessage", (newMessage)=>{
            if(selectedUser && newMessage.senderId === selectedUser._id){
                newMessage.seen = true;
                setMessages((prevMessages)=> [...prevMessages, newMessage]);
                axios.put(`/api/messages/mark/${newMessage._id}`);
            }else{
                setUnseenMessages((prevUnseenMessages)=>({
                    ...prevUnseenMessages, [newMessage.senderId] : 
                    prevUnseenMessages[newMessage.senderId] ? prevUnseenMessages
                    [newMessage.senderId] + 1 : 1
                }))
            }
        })
    }

    // function to unsubscribe from messages
    const unsubscribeFromMessages = ()=>{
        if(socket) socket.off("newMessage");
    }

    useEffect(()=>{
        subscribeToMessages();
        return ()=> unsubscribeFromMessages();
    },[socket, selectedUser])

    // Deletes a message and removes it from the current chat.
    const deleteMessage = async (id) => {
        try {
            const { data } = await axios.delete(`/api/messages/${id}`);
            if (data.success) {
                setMessages((prevMessages) => prevMessages.filter((message) => message._id !== id));
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    // Removes a message in real time when the sender deletes it.
    useEffect(() => {
        if (!socket) return;
        const handleMessageDeleted = ({ id }) => {
            setMessages((prevMessages) => prevMessages.filter((message) => message._id !== id));
        };
        socket.on("messageDeleted", handleMessageDeleted);
        return () => socket.off("messageDeleted", handleMessageDeleted);
    }, [socket]);

       // reminder popup with sound
    useEffect(() => {
        if (!socket) return;

        const playSound = () => {
            try {
                const audio = new AudioContext();
                [0, 0.3, 0.6].forEach((delay) => {
                    const beep = audio.createOscillator();
                    const volume = audio.createGain();
                    const start = audio.currentTime + delay;
                    beep.frequency.value = 880;
                    volume.gain.setValueAtTime(0.3, start);
                    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
                    beep.connect(volume);
                    volume.connect(audio.destination);
                    beep.start(start);
                    beep.stop(start + 0.2);
                });
                setTimeout(() => audio.close(), 1500);
            } catch (error) {
                console.log(error.message);
            }
        };

        const showReminder = ({ text }) => {
            playSound();
            toast.custom((t) => (
                <div className='w-[90vw] max-w-sm flex gap-3 p-4 rounded-2xl bg-[#1e1b36] border border-violet-500/50 shadow-2xl text-white'>
                    <span className='text-3xl animate-bounce'>⏰</span>
                    <div className='flex-1 min-w-0'>
                        <p className='text-xs font-semibold text-violet-300'>REMINDER</p>
                        <p className='text-sm break-words'>{text}</p>
                    </div>
                    <button type='button' onClick={() => toast.dismiss(t.id)} className='self-start text-gray-400 cursor-pointer'>✕</button>
                </div>
            ), { duration: 15000 });
        };

        socket.on("reminder", showReminder);
        return () => socket.off("reminder", showReminder);
    }, [socket]);
    const value = {
        messages, users, selectedUser, getUsers, getMessages, sendMessage,
        setSelectedUser, unseenMessages, setUnseenMessages, deleteMessage
    }

    return (
    <ChatContext.Provider value={value}>
            { children }
    </ChatContext.Provider>
    )
}