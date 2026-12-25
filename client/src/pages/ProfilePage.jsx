import React, { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import assets from '../assets/assets';
import { AuthContext } from '../../context/AuthContext';

const inputStyle = 'w-full p-3 rounded-xl bg-white/10 border border-white/10 outline-none focus:border-violet-400 placeholder-gray-400'

const ProfilePage = () => {

  const { authUser, updateProfile } = useContext(AuthContext)
  const [selectedImg, setSelectedImg] = useState(null)
  const [removePhoto, setRemovePhoto] = useState(false)
  const [name, setName] = useState(authUser.fullName)
  const [bio, setBio] = useState(authUser.bio)
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedImg) {
      await updateProfile({ fullName: name, bio, removePhoto });
      navigate('/');
      return;
    }
    const reader = new FileReader();
    reader.readAsDataURL(selectedImg);
    reader.onload = async () => {
      await updateProfile({ profilePic: reader.result, fullName: name, bio });
      navigate('/');
    }
  }

  const preview = selectedImg ? URL.createObjectURL(selectedImg) : (!removePhoto && authUser?.profilePic) || assets.avatar_icon
  const hasPhoto = selectedImg || (authUser?.profilePic && !removePhoto)

  return (
    <div className='min-h-dvh flex items-center justify-center p-5 text-white backdrop-blur-2xl'>
      <form onSubmit={handleSubmit} className='w-full max-w-md flex flex-col gap-4 p-6 sm:p-8 rounded-3xl bg-[#1e1b36]/70 border border-violet-400/30 shadow-[0_0_60px_rgba(139,92,246,0.35)]'>
        <div className='flex items-center justify-between'>
          <button type='button' onClick={() => navigate('/')} className='px-4 py-1.5 text-sm rounded-full border border-white/20 hover:bg-white/10 cursor-pointer'>← Back</button>
          <h3 className='text-xl font-semibold'>Your profile</h3>
        </div>

        <label htmlFor='avatar' className='self-center flex flex-col items-center gap-2 cursor-pointer'>
          <input onChange={(e) => { setSelectedImg(e.target.files[0]); setRemovePhoto(false); e.target.value = '' }} type='file' id='avatar' accept='.png, .jpg, .jpeg' hidden />
          <img src={preview} alt='' className='w-28 h-28 object-cover rounded-full ring-4 ring-violet-500/50 hover:opacity-80' />
          <span className='text-xs text-violet-300'>Change photo</span>
        </label>

        {hasPhoto && (
          <button type='button' onClick={() => { setSelectedImg(null); setRemovePhoto(true) }} className='self-center text-xs text-red-400 cursor-pointer'>Remove photo</button>
        )}

        <input onChange={(e) => setName(e.target.value)} value={name} type='text' required placeholder='Your name' className={inputStyle} />
        <textarea onChange={(e) => setBio(e.target.value)} value={bio} required rows={4} placeholder='Write profile bio' className={inputStyle}></textarea>

        <button type='submit' className='py-3 rounded-full font-medium bg-gradient-to-r from-purple-400 to-violet-600 hover:opacity-90 cursor-pointer'>Save changes</button>
      </form>
    </div>
  )
}

export default ProfilePage