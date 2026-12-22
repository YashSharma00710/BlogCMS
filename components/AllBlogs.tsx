"use client"
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import Image from "next/image";
import { Bounce, toast, Zoom, ToastContainer } from 'react-toastify';
import { useRouter } from 'next/navigation';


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

type FormValues = {
    title: string,
    description: string,
    image: FileList,
    content: string,
}

const fetchBlogs = async (): Promise<Blog[]> => {
    const response = await fetch("/api/giveBlogsLogic");
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to fetch blogs.");
    }

    return data.blogData ?? [];
};


const AllBlogs = () => {
    const [editScreen, seteditScreen] = useState<{ value: boolean; blogData: Blog | null; }>({ value: false, blogData: null })
    const [previewImage, setPreviewImage] = useState("");
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const router = useRouter();
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({})
    const contentValue = useWatch({ control, name: "content" });

    const refreshBlogs = async () => {
        try {
            setBlogs(await fetchBlogs());
            setError("");
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to fetch blogs.");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = async (blogId: string) => {
        try {
            setError("");
            const response = await fetch("/api/editBlogLogic", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ id: blogId })
            });
            const data = await response.json();

            if (!response.ok || !data.blogForEdit) {
                throw new Error(data.message || "Failed to load this blog.");
            }

            seteditScreen({ value: true, blogData: data.blogForEdit });
            reset({
                title: data.blogForEdit.title,
                description: data.blogForEdit.description,
                content: data.blogForEdit.content,
                image: undefined
            });
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to load this blog.");
        }
    }

    const handleBlogDelete = async (blogId: string, imageId: string) => {
        try {
            setError("");
            const response = await fetch("/api/deleteBlogLogic", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ blogId, imageId }),
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete blog.");
            }

            await refreshBlogs();
            window.dispatchEvent(new Event("blog-count-change"));
            toast.success('Blog deleted successfully', {
                position: "top-right",
                autoClose: 1000,
                hideProgressBar: true,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "light",
                transition: Zoom,
            });
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to delete blog.");
        }
    }

    const onSubmit = async (data: FormValues) => {
        const formdata = new FormData();
        const blogId = editScreen.blogData?._id;
        const imageId = editScreen.blogData?.imageId;

        if (!blogId || !imageId) {
            setError("This blog could not be updated. Please close the editor and try again.");
            return;
        }
        formdata.append("_id", blogId);
        formdata.append("imageId", imageId);

        for (const [key, value] of Object.entries(data)) {
            if (value instanceof FileList) {
                if (value.length > 0) {
                    formdata.append(key, value[0]);
                }
            } else {
                formdata.append(key, value);
            }
        }

        try {
            setError("");
            const response = await fetch("/api/editBlogLogic", {
                method: "PATCH",
                body: formdata
            });
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to save your changes.");
            }


            reset();
            setPreviewImage("");
            seteditScreen({ value: false, blogData: null });
            toast.success('Edit successfully', {
                position: "top-right",
                autoClose: 1000,
                hideProgressBar: true,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "light",
                transition: Zoom,
            });
            await refreshBlogs();
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to save your changes.");
        }
    }

    useEffect(() => {
        const loadBlogs = async () => {
            const loadedBlogs = await fetchBlogs();
            setBlogs(loadedBlogs);
            setLoading(false);
        }

        void loadBlogs();

    }, []);
    return (
        <>
            <ToastContainer
                position="top-right"
                autoClose={1000}
                hideProgressBar={true}
                newestOnTop={false}
                closeOnClick={false}
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
                transition={Bounce}
            />
            <div className="mx-auto w-full max-w-7xl">
                {
                    editScreen.value ?
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="border-b border-slate-200 bg-slate-50/80 px-5 py-5 sm:px-8">
                                <button
                                    type="button"
                                    onClick={() => {
                                        reset();
                                        setPreviewImage("");
                                        seteditScreen({ value: false, blogData: null });
                                        setError("");
                                    }}
                                    className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-700"
                                >
                                    <span aria-hidden="true">←</span> Back to all blogs
                                </button>
                                <div className="flex flex-wrap items-end justify-between gap-4">
                                    <div>
                                        <p className="mb-1 text-sm font-semibold text-indigo-600">POST EDITOR</p>
                                        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Edit your story</h2>
                                        <p className="mt-1 text-sm text-slate-500">Polish your writing and keep your readers up to date.</p>
                                    </div>
                                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        Published
                                    </span>
                                </div>
                            </div>

                            <div className="p-5 sm:p-8">
                                {error && (
                                    <p role="alert" className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                        {error}
                                    </p>
                                )}
                                <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_19rem]">
                                    <div className="space-y-6">
                                        <div className="rounded-2xl border border-slate-200 p-5 sm:p-6">
                                            <div className="mb-5">
                                                <h3 className="font-semibold text-slate-900">Story details</h3>
                                                <p className="mt-1 text-sm text-slate-500">Give your post a clear title and a compelling introduction.</p>
                                            </div>
                                            <div className="space-y-5">
                                                <div>
                                                    <label htmlFor="title" className="mb-2 block text-sm font-semibold text-slate-700">Title</label>
                                                    <input
                                                        id="title"
                                                        type="text"
                                                        placeholder="Give your story a title"
                                                        {...register("title", {
                                                            required: "Title is required",
                                                            minLength: { value: 3, message: "Title must be at least 3 characters" },
                                                            maxLength: { value: 20, message: "Title must be under 20 characters" }
                                                        })}
                                                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                                    />
                                                    {errors.title && <p className="mt-2 text-sm text-rose-600">{errors.title.message}</p>}
                                                </div>
                                                <div>
                                                    <label htmlFor="description" className="mb-2 block text-sm font-semibold text-slate-700">Short description</label>
                                                    <input
                                                        id="description"
                                                        type="text"
                                                        placeholder="What should readers know before they dive in?"
                                                        {...register("description", {
                                                            required: "Description is required",
                                                            minLength: { value: 3, message: "Description must be at least 3 characters" },
                                                            maxLength: { value: 40, message: "Description must be under 40 characters" }
                                                        })}
                                                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                                    />
                                                    {errors.description && <p className="mt-2 text-sm text-rose-600">{errors.description.message}</p>}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="overflow-hidden rounded-2xl border border-slate-200">
                                            <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
                                                <h3 className="font-semibold text-slate-900">Your content</h3>
                                                <p className="mt-1 text-sm text-slate-500">Write the body of your post below.</p>
                                            </div>
                                            <textarea
                                                id="content"
                                                rows={16}
                                                placeholder="Start writing your story..."
                                                {...register("content", {
                                                    required: "Content is required",
                                                    minLength: { value: 50, message: "Content must be at least 50 characters" },
                                                    maxLength: { value: 10000, message: "Content must be under 5000 characters" }
                                                })}
                                                className="min-h-80 w-full resize-y border-0 px-5 py-5 text-base leading-7 text-slate-700 outline-none placeholder:text-slate-400 focus:ring-0 sm:px-6"
                                            />
                                            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-400 sm:px-6">
                                                <span>Minimum 50 characters</span>
                                                <span>{contentValue?.length ?? 0} / 5000</span>
                                            </div>
                                            {errors.content && <p className="px-5 pb-4 text-sm text-rose-600 sm:px-6">{errors.content.message}</p>}
                                        </div>
                                    </div>

                                    <aside className="space-y-5">
                                        <div className="rounded-2xl border border-slate-200 p-4">
                                            <div className="mb-4">
                                                <h3 className="font-semibold text-slate-900">Cover image</h3>
                                                <p className="mt-1 text-sm text-slate-500">Make a strong first impression.</p>
                                            </div>
                                            <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                                                {previewImage || editScreen.blogData?.image ? (
                                                    <Image
                                                        src={previewImage || editScreen.blogData?.image || ""}
                                                        alt="Blog cover preview"
                                                        fill
                                                        sizes="(max-width: 1280px) 100vw, 304px"
                                                        className="object-cover"
                                                        unoptimized={Boolean(previewImage)}
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center text-sm text-slate-400">No cover image</div>
                                                )}
                                            </div>
                                            <label htmlFor="image" className="mb-2 block text-sm font-semibold text-slate-700">Replace cover</label>
                                            <input
                                                id="image"
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                {...register("image", {
                                                    onChange: (event) => {
                                                        const file = event.target.files?.[0];
                                                        setPreviewImage(file ? URL.createObjectURL(file) : "");
                                                    }
                                                })}
                                                className="block w-full cursor-pointer rounded-xl border border-slate-300 text-sm text-slate-600 file:mr-3 file:cursor-pointer file:border-0 file:bg-slate-100 file:px-3 file:py-2.5 file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
                                            />
                                            <p className="mt-2 text-xs leading-5 text-slate-400">JPEG, PNG or WebP. Leave this empty to keep the current image.</p>
                                        </div>

                                        <div className="rounded-2xl bg-indigo-50 p-4">
                                            <p className="text-sm font-semibold text-indigo-900">Ready to publish?</p>
                                            <p className="mt-1 text-sm leading-5 text-indigo-700">Your changes will update the live post as soon as you save.</p>
                                        </div>

                                        <div className="flex flex-col gap-3">
                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {isSubmitting ? "Saving changes..." : "Save changes"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    reset();
                                                    setPreviewImage("");
                                                    seteditScreen({ value: false, blogData: null });
                                                    setError("");
                                                }}
                                                className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </aside>
                                </form>
                            </div>
                        </section>
                        :
                        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white px-3 py-5 shadow-sm sm:px-5 lg:h-screen lg:overflow-y-scroll">
                            <div className='lg:h-full lg:overflow-y-scroll scrollbar-none'>
                                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-2xl font-bold text-slate-900">Your blogs</h2>
                                        <p className="mt-1 text-sm text-slate-500">
                                            View and manage your published posts.
                                        </p>
                                    </div>

                                </div>

                                {error && (
                                    <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
                                        {error}
                                    </p>
                                )}

                                {loading ? (
                                    <div
                                        aria-label="Loading blogs"
                                        aria-busy="true"
                                        className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
                                    >
                                        {Array.from({ length: 3 }, (_, index) => (
                                            <div key={index} className="animate-pulse space-y-3 rounded-xl border border-slate-200 p-4">
                                                <div className="h-40 rounded-lg bg-slate-200" />
                                                <div className="h-5 w-3/4 rounded bg-slate-200" />
                                                <div className="h-4 w-full rounded bg-slate-100" />
                                                <div className="h-4 w-5/6 rounded bg-slate-100" />
                                            </div>
                                        ))}
                                    </div>
                                ) : blogs.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                                        <h3 className="text-lg font-semibold text-slate-800">No blogs yet</h3>
                                        <p className="mt-2 text-sm text-slate-500">
                                            Create your first post and it will appear here.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => router.push("/userDashboard/createBlog")}
                                            className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                        >
                                            Create your first blog
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                        {blogs.map((blog) => (
                                            <article
                                                key={blog._id}
                                                className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
                                            >
                                                <Image
                                                    src={blog.image}
                                                    width={700}
                                                    height={400}
                                                    alt={blog.title}
                                                    className="h-44 w-full object-cover cursor-pointer"
                                                    loading="eager"
                                                    onClick={() => router.push(`/blogs/${blog.user}`)}

                                                />

                                                <div className="p-4">
                                                    <h3 className="truncate text-lg font-semibold text-slate-900">
                                                        {blog.title}
                                                    </h3>
                                                    <p className="mt-1 line-clamp-2 min-h-10 text-sm text-slate-500">
                                                        {blog.description}
                                                    </p>
                                                    <p className="mt-3 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-slate-600">
                                                        {blog.content}
                                                    </p>
                                                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                                        <span className="text-xs font-medium text-slate-400">Published</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => void handleEdit(blog._id)}
                                                            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => void handleBlogDelete(blog._id, blog?.imageId)}
                                                            aria-label={`Delete ${blog.title}`}
                                                            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>

                                )}
                            </div>
                        </section>
                }
            </div>
        </>

    )
}

export default AllBlogs