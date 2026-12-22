"use client"
import { useEffect, useRef, useState } from "react";
import { UseVerify } from "@/context/VerifyContext";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface Blog {
  _id: string;
  user: string;
  role: string;
  title: string;
  description: string;
  content: string;
  image: string;
}

export default function Home() {
  const router = useRouter();
  const blogContainerRef = useRef<HTMLDivElement | null>(null)
  const { user } = UseVerify();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const blogData = async () => {
      try {
        const response = await fetch(`/api/giveBlogsLogic?page=${currentPage}`);
        if (!response.ok) {
          throw new Error("Unable to load your blogs.");
        }

        const data = await response.json();
        setBlogs(data.blogData ?? []);
        setTotalPages(data.totalPages ?? 1);
      } catch {
        setError("Unable to load your blogs. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    blogData();
  }, [currentPage, user?.username]);

  const handleClick = () => {
    // console.log(`${user?.username}`)
    router.push(`/blogs/${user?.username}`)
  }
  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 py-6 sm:py-8">
      <header className="space-y-2">
        <p className="text-sm font-medium text-gray-500">Welcome {user?.role}</p>
        <h1 className="text-3xl font-bold">Hey, this is your blog</h1>
      </header>

      <section aria-labelledby="my-blogs-title" className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 id="my-blogs-title" className="text-2xl font-bold">My Blogs</h2>
        </div>

        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>
        ) : isLoading ? (
          <div
            aria-label="Loading blogs"
            aria-busy="true"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="animate-pulse space-y-4 rounded-xl bg-gray-100 p-4">
                <div className="h-48 rounded-lg bg-gray-200" />
                <div className="h-6 w-3/4 rounded bg-gray-200" />
                <div className="h-4 w-full rounded bg-gray-200" />
                <div className="h-4 w-5/6 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <p className="rounded-xl bg-gray-100 p-6 text-center text-gray-600">
            You haven&apos;t published any blogs yet.
          </p>
        ) : (
          <div className="relative">
            {blogs.length > 2 &&
              <>
                <button
                  onClick={() => {
                    if (blogContainerRef.current) {
                      blogContainerRef.current.scrollBy({
                        left: -700,
                        behavior: "smooth"
                      });
                    }
                  }}
                  className="absolute hover:scale-110 left-4 top-1/2 z-10 rounded-full text-white cursor-pointer bg-[#000000b8] px-4 py-2 shadow"
                >
                  {`<`}
                </button>
                <button
                  onClick={() => {
                    if (blogContainerRef.current) {
                      blogContainerRef.current.scrollBy({
                        left: 700,
                        behavior: "smooth"
                      });
                    }
                  }}
                  className="absolute hover:scale-110 right-4 top-1/2 z-10 rounded-full text-white cursor-pointer bg-[#000000b8] px-4 py-2 shadow"
                >
                  {`>`}
                </button>
              </>
            }
            <div ref={blogContainerRef} className="flex gap-4 w-full h-full overflow-auto scrollbar-none">
              {blogs.map((blog) => (
                <article onClick={handleClick} key={blog._id} className="flex cursor-pointer h-[23rem] w-[calc(100vw-4rem)] max-w-sm shrink-0 flex-col gap-3 rounded-xl bg-gray-100 p-3 sm:w-108 sm:p-4">
                  <Image
                    src={blog.image}
                    width={700}
                    height={400}
                    alt={blog.title}
                    loading="eager"
                    className="h-48 w-full rounded-lg object-cover"
                  />
                  <h3 className="text-xl font-semibold">{blog.title}</h3>
                  <p className="text-sm text-gray-600">{blog.description}</p>
                  <p className="wrap-break-word line-clamp-2 text-sm">
                    {blog.content}

                  </p>
                </article>
              ))}
            </div>

          </div>

        )}
        {!isLoading && !error && blogs.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-10">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="disabled:text-gray-400"
            >
              ← Previous
            </button>
            <span>{currentPage} / {totalPages}</span>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="disabled:text-gray-400"
            >
              Next →
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
