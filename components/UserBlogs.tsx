"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Blog {
    _id: string;
    user: string;
    title: string;
    description: string;
    content: string;
    image: string;
}

const UserBlogs = ({ username }: { username: string }) => {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [currentPage, setcurrentPage] = useState(1)
    const [totalPages, settotalPages] = useState(1)
    const [totalBlogs, settotalBlogs] = useState(0)

    useEffect(() => {
        let isCurrent = true;

        const loadBlogs = async () => {
            try {
                const response = await fetch(`/api/blogs/${username}?page=${currentPage}`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load this user's blogs.");
                }

                if (isCurrent) {
                    setBlogs(data.blogData ?? []);
                    settotalPages(data.totalPages ?? 1)
                    settotalBlogs(data.totalBlogs)
                }
            } catch (loadError) {
                if (isCurrent) {
                    setError(
                        loadError instanceof Error
                            ? loadError.message
                            : "Unable to load this user's blogs."
                    );
                }
            } finally {
                if (isCurrent) {
                    setIsLoading(false);
                }
            }
        };

        void loadBlogs();
        return () => {
            isCurrent = false;
        };
    }, [username, currentPage]);



    return (
        <main className="mx-auto w-full max-w-4xl py-10 sm:py-14">
            <header className="mb-8 rounded-3xl bg-amber-100 px-6 py-8 sm:px-10">
                <Link
                    href="/"
                    className="text-sm font-semibold text-indigo-700 transition hover:text-indigo-900"
                >
                    &larr; Home
                </Link>
                <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-700">
                    Blog author
                </p>
                <h1 className="mt-2 wrap-break-word text-3xl font-bold text-slate-900 sm:text-4xl">
                    {decodeURIComponent(username)}&apos;s blogs
                </h1>
                {!isLoading && !error && (
                    <p className="mt-3 text-slate-600">
                        {totalBlogs} {totalBlogs === 1 ? "post" : "posts"}
                    </p>
                )}
            </header>

            {error ? (
                <p role="alert" className="rounded-2xl bg-rose-50 p-5 text-rose-700">
                    {error}
                </p>
            ) : isLoading ? (
                <div aria-label="Loading blogs" aria-busy="true" className="space-y-6">
                    {Array.from({ length: 2 }, (_, index) => (
                        <div
                            key={index}
                            className="animate-pulse space-y-4 rounded-2xl border border-slate-200 p-5"
                        >
                            <div className="h-64 rounded-xl bg-slate-200" />
                            <div className="h-7 w-2/3 rounded bg-slate-200" />
                            <div className="h-4 w-full rounded bg-slate-100" />
                            <div className="h-4 w-5/6 rounded bg-slate-100" />
                        </div>
                    ))}
                </div>
            ) : blogs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                    <h2 className="text-xl font-semibold text-slate-800">No blogs yet</h2>
                    <p className="mt-2 text-slate-600">
                        {username} hasn&apos;t published any blogs.
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    <section aria-label={`${username}'s blogs`} className="space-y-7">
                        {blogs.map((blog) => (
                            <article
                                key={blog._id}
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                            >
                                <Image
                                    src={blog.image}
                                    width={1200}
                                    height={675}
                                    alt={blog.title}
                                    loading="eager"
                                    className="max-h-112 w-full bg-slate-100 object-cover"
                                />
                                <div className="p-6 sm:p-8">
                                    <p className="text-sm font-medium text-indigo-700">{blog.user}</p>
                                    <h2 className="mt-2 wrap-break-word text-2xl font-bold text-slate-900 sm:text-3xl">
                                        {blog.title}
                                    </h2>
                                    <p className="mt-3 text-base leading-7 text-slate-600">
                                        {blog.description}
                                    </p>
                                    <div className="mt-6 border-t border-slate-100 pt-6">
                                        <p className="whitespace-pre-wrap wrap-break-word text-base leading-8 text-slate-700">
                                            {blog.content}
                                        </p>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </section>
                    <div className="PAGINATION flex justify-center gap-10">
                        <button className={`disabled:text-gray-400`} disabled={currentPage === 1} onClick={() => { setcurrentPage(currentPage - 1) }} >← Previous</button>
                        <span>
                            {currentPage} / {totalPages}
                        </span>
                        <button className={`disabled:text-gray-400`} disabled={currentPage === totalPages} onClick={() => { setcurrentPage(currentPage + 1) }}>Next → </button>
                    </div>
                </div>
            )}
        </main>
    );
};

export default UserBlogs;
