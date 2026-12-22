"use client";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { UseVerify } from "@/context/VerifyContext";
import { useState } from "react";

interface RegisterFormData {
    username: string;
    email: string;
    password: string;
}

export default function Register() {
    const [error, seterror] = useState("")
    const { setUser } = UseVerify();
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false)

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFormData>();

    const onSubmit = async (data: RegisterFormData) => {
        console.log(data);
        try {
            const response = await fetch("/api/registerLogic", {
                method: "POST",
                headers: {
                    "content-type": "application/json"
                },
                body: JSON.stringify(data)
            })
            const result = await response.json()
            console.log(result)
            if (!response.ok) {
                // throw new Error(result.message || "something went wrong")
                seterror(result.message || "something went wrong")
                return;
            }
            setUser(result.user)
            router.push("/")

        } catch (error) {
            console.error("Error during registration:", error);
        }
    };

    return (
        <div className="flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-8">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-slate-900">
                        Create an account
                    </h1>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    {/* Username */}
                    <div>
                        <label htmlFor="username" className="mb-2 block text-sm font-medium text-slate-700">
                            Username
                        </label>

                        <input id="username" type="text" placeholder="Enter your username" autoComplete="username" {...register("username", {
                            required: "Username is required",
                            minLength: {
                                value: 3,
                                message: "Username must be at least 3 characters",
                            },
                        })} className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                        {errors.username && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.username.message}
                            </p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700" >
                            Email address
                        </label>

                        <input id="email" type="email" placeholder="you@example.com" autoComplete="email" {...register("email", {
                            required: "Email is required",
                            pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: "Enter a valid email address",
                            },
                        })} className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                        {errors.email && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700" >
                            Password
                        </label>
                        <div className="relative">

                            <input id="password" type={showPassword ? "text" : "password"} placeholder="Create a strong password" {...register("password", {
                                required: "Password is required",
                                minLength: {
                                    value: 8,
                                    message: "Password must be at least 8 characters",
                                },
                            })}
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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

                        <p className="mt-1 text-xs text-slate-500">
                            Use at least 8 characters.
                        </p>
                    </div>

                    {/* Submit Button */}
                    <button type="submit" disabled={isSubmitting} className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">
                        {isSubmitting ? "Creating account..." : "Create account"}
                    </button>
                    <p className="text-red-600 text-center">{error}</p>
                </form>

                <p className="mt-6 text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <a href="/login" className="font-semibold text-indigo-600 hover:text-indigo-700" >
                        Log in
                    </a>
                </p>
            </div>
        </div>
    );
}
