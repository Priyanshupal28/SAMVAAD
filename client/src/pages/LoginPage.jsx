import React, { useContext, useState } from 'react'
import assets from '../assets/assets'
import { AuthContext } from '../../context/AuthContext'

const inputStyle = 'w-full p-3 rounded-xl bg-white/10 border border-white/10 outline-none focus:border-violet-400 placeholder-gray-400'

const LoginPage = () => {

  const [currState, setCurrState] = useState("Sign up")
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [bio, setBio] = useState("")
  const [isDataSubmitted, setIsDataSubmitted] = useState(false)

  const { login } = useContext(AuthContext)
  const isSignup = currState === "Sign up"

  const onSubmitHandler = (event) => {
    event.preventDefault()
    if (isSignup && !isDataSubmitted) {
      setIsDataSubmitted(true)
      return
    }
    login(isSignup ? 'signup' : 'login', { fullName, email, password, bio })
  }

  const switchState = (state) => {
    setCurrState(state)
    setIsDataSubmitted(false)
  }

  return (
    <div className='min-h-dvh flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-24 p-5 backdrop-blur-2xl text-white'>

      {/* ------- left ------- */}
      <div className='flex flex-col items-center lg:items-start gap-4 text-center lg:text-left max-w-md'>
        <img src={assets.logo_big} alt="SAMVAAD" className='w-40 lg:w-72' />
        <h1 className='text-2xl lg:text-4xl font-semibold'>Chat now. <span className='text-violet-400'>Reply on time.</span></h1>
        <p className='text-sm lg:text-base text-gray-300'>Set a reminder on any message you receive, so you never forget to reply.</p>
        <span className='px-4 py-2 rounded-full text-sm text-violet-200 bg-violet-500/20 border border-violet-400/30'>⏰ Smart message reminders</span>
      </div>

      {/* ------- right ------- */}
      <form onSubmit={onSubmitHandler} className='w-full max-w-sm flex flex-col gap-4 p-6 sm:p-8 rounded-3xl bg-[#1e1b36]/70 border border-violet-400/30 shadow-[0_0_60px_rgba(139,92,246,0.35)]'>
        <div className='flex justify-between items-center'>
          <h2 className='text-2xl font-semibold'>{isSignup ? "Create account" : "Welcome back"}</h2>
          {isDataSubmitted && <img onClick={() => setIsDataSubmitted(false)} src={assets.arrow_icon} alt="Back" className='w-5 cursor-pointer' />}
        </div>

        {isSignup && !isDataSubmitted && (
          <input onChange={(e) => setFullName(e.target.value)} value={fullName} type="text" placeholder="Full Name" required className={inputStyle} />
        )}

        {!isDataSubmitted && (
          <>
            <input onChange={(e) => setEmail(e.target.value)} value={email} type="email" placeholder='Email Address' required className={inputStyle} />
            <input onChange={(e) => setPassword(e.target.value)} value={password} type="password" placeholder='Password' required className={inputStyle} />
          </>
        )}

        {isSignup && isDataSubmitted && (
          <textarea onChange={(e) => setBio(e.target.value)} value={bio} rows={4} placeholder='Provide a short bio...' required className={inputStyle}></textarea>
        )}

        <label className='flex items-center gap-2 text-xs text-gray-400'>
          <input type="checkbox" required className='accent-violet-500' />
          Agree to the terms of use & privacy policy
        </label>

        <button type='submit' className='py-3 rounded-full font-medium bg-gradient-to-r from-purple-400 to-violet-600 hover:opacity-90 cursor-pointer'>
          {!isSignup ? "Login" : isDataSubmitted ? "Create Account" : "Continue"}
        </button>

        <p className='text-sm text-center text-gray-400'>
          {isSignup ? "Already have an account? " : "New here? "}
          <span onClick={() => switchState(isSignup ? "Login" : "Sign up")} className='font-medium text-violet-400 cursor-pointer'>
            {isSignup ? "Login" : "Create account"}
          </span>
        </p>
      </form>
    </div>
  )
}

export default LoginPage