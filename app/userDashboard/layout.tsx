"use client"
import { UseVerify } from "@/context/VerifyContext";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";

interface Blog {
    _id: string;
    user: string;
    role: string;
    title: string;
    description: string;
    content: string;
    image: string;
    imageId: string;
}


export default function DashboardLayout({ children }: LayoutProps<"/">) {
    const pathname = usePathname();
    const router = useRouter()
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const { user, setUser } = UseVerify();
    const name = pathname.split("userDashboard/")[1]

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const response = await fetch("/api/giveBlogsLogic");
                const data = await response.json();

                if (response.ok) {
                    setBlogs(data.blogData ?? []);
                }
            } catch {
                setBlogs([]);
            }
        };

        fetchBlogs();

        window.addEventListener("blog-count-change", fetchBlogs);
        return () => window.removeEventListener("blog-count-change", fetchBlogs);
    }, [pathname])

    const handleLogout = async () => {
        const response = await fetch("/api/logoutLogic");
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Logout failed.");
        }

        setUser(null);
        router.push("/login");

    };


    return (
        <div className="mx-auto w-full max-w-7xl py-5 sm:py-8">
            <header className="mb-5 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-amber-50 px-4 py-5 sm:mb-7 sm:px-8 sm:py-7">
                <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-indigo-700">
                    BlogCMS workspace
                </p>
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Dashboard</h1>
                        <p className="mt-2 text-sm text-slate-600 sm:text-base">
                            Welcome back{user?.username ? `, ${user.username}` : ""}. Manage your posts in one place.
                        </p>
                    </div>
                    <div className="min-w-[120px] rounded-xl border border-white bg-white/80 px-4 py-3 shadow-sm sm:min-w-[180px] sm:rounded-2xl sm:px-5 sm:py-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                            Total blogs
                        </p>
                        <p className="mt-1 text-3xl font-bold text-indigo-700">{blogs.length}</p>
                    </div>
                </div>
            </header>

            <main className="flex min-w-0 flex-col items-stretch gap-4 lg:flex-row lg:gap-7">
                <aside className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 lg:w-56 lg:flex-col lg:items-stretch lg:self-start">
                    <div className="w-full min-w-0 lg:flex-none">
                        <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Workspace
                        </p>
                        <nav aria-label="Dashboard sections" className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
                            <button
                                type="button"
                                onClick={() => router.push("/userDashboard/allBlogs")}
                                className={`min-w-0 whitespace-nowrap rounded-lg px-2 py-2.5 text-center text-sm font-semibold transition sm:px-3 lg:text-left ${name === "allBlogs" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-indigo-700"}`}
                            >
                                All blogs
                            </button>
                            <button
                                type="button"
                                onClick={() => router.push("/userDashboard/createBlog")}
                                className={`min-w-0 whitespace-nowrap rounded-lg px-2 py-2.5 text-center text-sm font-semibold transition sm:px-3 lg:text-left ${name === "createBlog" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-indigo-700"}`}
                            >
                                Create a blog
                            </button>
                        </nav>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="ml-auto shrink-0 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 lg:ml-0 lg:mt-3 lg:w-full lg:text-left"
                    >
                        Log out
                    </button>
                </aside>
                <div className="min-w-0 flex-1">{children}</div>
            </main>
        </div>
    );
}