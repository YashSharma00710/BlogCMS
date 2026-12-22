"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { UseVerify } from "@/context/VerifyContext";
import { useRouter } from "next/navigation";

interface User {
    _id: string;
    username: string;
}

const Navbar = () => {
    const [searchedUsers, setsearchedUsers] = useState<User[]>([])
    const { user } = UseVerify();
    const [menuOpen, setMenuOpen] = useState(false);
    const linkClass = "rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white/70 hover:text-indigo-700";
    const router = useRouter();

    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const handlesearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (timer.current !== null) {
            clearTimeout(timer.current);
            setsearchedUsers([])
        }
        if (value.length > 0) {
            timer.current = setTimeout(() => {
                const fetchingAPI = async () => {
                    const response = await fetch("/api/search", {
                        method: "POST",
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify({
                            value
                        })
                    })
                    const data = await response.json();
                    setsearchedUsers(data.message)
                }
                fetchingAPI();
            }, 1000)
        }
    }
    const handleUserSearch = (username: string) => {
        if (inputRef.current) {
            inputRef.current.value = "";
        }
        router.push(`/blogs/${username}`)
        setsearchedUsers([])
    }
    return (
        <header className="top-0 z-50 w-full border-b border-amber-200 bg-amber-100/95 backdrop-blur">
            <div className="mx-auto flex min-h-16 w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:flex-nowrap sm:px-6 lg:px-8">
                <Link
                    href="/"
                    onClick={() => setMenuOpen(false)}
                    className="order-1 flex shrink-0 items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 sm:order-none sm:gap-3"
                    aria-label="BlogCMS home"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-lg font-black text-white shadow-sm sm:h-10 sm:w-10">
                        B
                    </span>
                    <span className="hidden text-lg font-black tracking-tight text-slate-900 min-[360px]:inline sm:text-xl">
                        Blog<span className="text-indigo-700">CMS</span>
                    </span>
                </Link>

                <div className="order-3 flex w-full min-w-0 flex-1 justify-end gap-2 sm:order-none sm:w-auto sm:gap-4">

                    {/*SEARCH */}

                    <div className="SEARCH relative order-3 w-full sm:order-none sm:w-auto">
                        <div className={`relative flex items-center pl-3 pr-9 
                            ${searchedUsers.length > 0 ? "rounded-t-xl rounded-b-none" : "rounded-xl"} border border-amber-300 bg-white shadow-sm transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20`}>
                            <input ref={inputRef} tabIndex={0} type="text" onBlur={() => setsearchedUsers([])} className="w-full bg-transparent py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 sm:w-56" onChange={handlesearch} />
                            <img src="/search.png" alt="" className="absolute right-3 top-1/2 size-5 -translate-y-1/2 opacity-60" />
                        </div>
                        {searchedUsers.length > 0 &&
                            <div className="absolute top-[calc(100%-1px)] z-20 w-full">
                                <ul className="overflow-hidden rounded-b-xl border border-t-0 border-amber-200 bg-white shadow-lg shadow-slate-900/10">
                                    {searchedUsers.map((i) => (
                                        <li key={i?._id} className="cursor-pointer border-b border-amber-100 px-3 py-2 text-sm text-slate-700 transition-colors last:border-b-0 hover:bg-indigo-50 hover:text-indigo-700" onMouseDown={() => handleUserSearch(i.username)}>
                                            {i?.username}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        }
                    </div>

                    {/* NAVBAR */}

                    <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
                        <span className="mr-2 rounded-full bg-white/70 px-3 py-2 text-sm text-slate-600">
                            {user ? (
                                <>
                                    <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
                                    {user.username}
                                </>
                            ) : (
                                "Not signed in"
                            )}
                        </span>
                        {user?.username ?
                            <Link href="/userDashboard/allBlogs" className={linkClass}>
                                Dashboard
                            </Link>
                            :
                            <>
                                <Link href="/register" className={linkClass}>
                                    Register
                                </Link>
                                <Link
                                    href="/login"
                                    className="ml-1 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
                                >
                                    Login
                                </Link>
                            </>
                        }
                    </nav>

                </div>

                <button
                    type="button"
                    aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={menuOpen}
                    aria-controls="mobile-navigation"
                    onClick={() => setMenuOpen((open) => !open)}
                    className="order-2 ml-auto flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300 text-slate-700 transition hover:bg-white/70 md:order-none md:hidden"
                >
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-5 w-5"
                    >
                        {menuOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>
            </div>
            {
                menuOpen && (
                    <nav
                        id="mobile-navigation"
                        aria-label="Mobile navigation"
                        className="border-t border-amber-200 bg-amber-50 px-4 py-4 md:hidden"
                    >
                        <div className="mx-auto flex max-w-7xl flex-col gap-2">
                            <p className="px-4 py-2 text-sm text-slate-600">
                                {user ? `Welcome, ${user.username}` : "Not signed in"}
                            </p>
                            {user?.username && (
                                <Link
                                    href="/userDashboard/allBlogs"
                                    onClick={() => setMenuOpen(false)}
                                    className={linkClass}
                                >
                                    Dashboard
                                </Link>
                            )}
                            {!user?.username && (
                                <>
                                    <Link
                                        href="/register"
                                        onClick={() => setMenuOpen(false)}
                                        className={linkClass}
                                    >
                                        Register
                                    </Link>
                                    <Link
                                        href="/login"
                                        onClick={() => setMenuOpen(false)}
                                        className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                    >
                                        Login
                                    </Link>
                                </>
                            )}
                        </div>
                    </nav>
                )
            }
        </header >
    );
};

export default Navbar;
