"use client"
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { UseVerify } from '@/context/VerifyContext'
import { useState } from 'react'

interface FormValues {
  data: string,
  password: string
}


const Login = () => {
  const [loginOrNot, setloginOrNot] = useState(" ")
  const [showPassword, setShowPassword] = useState(false)
  const { user, setUser } = UseVerify()
  const router = useRouter()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>()

  const onSubmit = async (data: FormValues) => {
    const response = await fetch("api/loginLogic", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify(data)
    })

    const result = await response.json()
    if (!response.ok) {
      // console.error("Login failed:", result.message)
      setloginOrNot(result.message)
      return
    }

    setUser(result?.user)
    setloginOrNot("Credential matched")
    router.push("/")
    // reset()
  }

  return (
    <div className="flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900">
            Login account
          </h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Username */}
          <div>
            <label htmlFor="data" className="mb-2 block text-sm font-medium text-slate-700">
              Username/Email
            </label>

            <input id="data" type="text" placeholder="Enter your username/email"  {...register("data", {
              required: "Data is required",
              minLength: {
                value: 3,
                message: "Data must be at least 3 characters",
              },
            })} className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {errors.data && (
              <p className="mt-1 text-sm text-red-600">
                {errors.data.message}
              </p>
            )}
          </div>
          {/* Password */}
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
              Password
            </label>

            <div className='relative'>
              <input id="password" type={showPassword ? 'text' : "password"} placeholder="Enter your Password"  {...register("password", {
                required: "Password is required",

              })} className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPassword ? "🙈" : "🙉"}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>


          {/* Submit Button */}
          <button type="submit" disabled={isSubmitting} className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">
            {isSubmitting ? "Logging In..." : "Login"}
          </button>
        </form>
        <p className='text-red-600 text-center'>{loginOrNot}</p>
        <p className="mt-6 text-center text-sm text-slate-500">
          Don't have any account?{" "}
          <a href="/register" className="font-semibold text-indigo-600 hover:text-indigo-700" >
            Register
          </a>
        </p>
      </div>
    </div>
  )
}

export default Login