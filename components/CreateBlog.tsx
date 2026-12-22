"use client"

import { useForm } from "react-hook-form";
import { Bounce, toast, ToastContainer, Zoom } from "react-toastify";

type FormValues = {
    title: string;
    description: string;
    image: File;
    content: string;
};

const CreateBlog = () => {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({});

    const onSubmit = async (data: FormValues) => {
        console.log(data);
        const formdata = new FormData();
        for (const [key, value] of Object.entries(data)) {
            if (value instanceof FileList) {
                console.log(value[0]);
                formdata.append(key, value[0]);
            } else {
                formdata.append(key, value);
            }
        }

        console.log(formdata);
        const response = await fetch("/api/createBlogLogic", {
            method: "POST",
            body: formdata,
        });
        const jawab = await response.json();
        // console.log(jawab);
        if (!response.ok) {
            toast.error(jawab.message || "Failed to create blog");
            return;
        }

        window.dispatchEvent(new Event("blog-count-change"));
        reset();
        toast.success('Blog created successfully', {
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
        // router.push("/userDashboard/allBlogs");
    };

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
            <div className="mx-auto w-full max-w-5xl">
                <header className="mb-6">
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-rose-600">
                        Post editor
                    </p>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                        Create a blog post
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                        Shape your idea into a story. Add the details below when you’re ready to publish.
                    </p>
                </header>

                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="min-w-0 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
                    >
                        <div className="border-b border-slate-100 pb-4">
                            <h2 className="text-lg font-semibold text-slate-900">Post details</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Give your post a clear title and a short introduction.
                            </p>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label htmlFor="title" className="mb-2 block text-sm font-semibold text-slate-700">
                                    Title
                                </label>
                                <input
                                    id="title"
                                    type="text"
                                    placeholder="e.g. A weekend in the mountains"
                                    autoComplete="title"
                                    aria-invalid={Boolean(errors.title)}
                                    aria-describedby={errors.title ? "title-error" : "title-help"}
                                    {...register("title", {
                                        required: "Title is required",
                                        minLength: {
                                            value: 3,
                                            message: "Title must be at least 3 characters",
                                        },
                                        maxLength: {
                                            value: 20,
                                            message: "Title must be under 20 characters",
                                        },
                                    })}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                                />
                                {errors.title ? (
                                    <p id="title-error" role="alert" className="mt-2 text-sm text-rose-600">
                                        {errors.title.message}
                                    </p>
                                ) : (
                                    <p id="title-help" className="mt-2 text-xs text-slate-400">
                                        Keep it short and easy to remember.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="description" className="mb-2 block text-sm font-semibold text-slate-700">
                                    Description
                                </label>
                                <input
                                    id="description"
                                    type="text"
                                    placeholder="What is this post about?"
                                    autoComplete="off"
                                    aria-invalid={Boolean(errors.description)}
                                    aria-describedby={errors.description ? "description-error" : "description-help"}
                                    {...register("description", {
                                        required: "Description is required",
                                        minLength: {
                                            value: 3,
                                            message: "Description must be at least 3 characters",
                                        },
                                        maxLength: {
                                            value: 40,
                                            message: "Description must be under 40 characters",
                                        },
                                    })}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                                />
                                {errors.description ? (
                                    <p id="description-error" role="alert" className="mt-2 text-sm text-rose-600">
                                        {errors.description.message}
                                    </p>
                                ) : (
                                    <p id="description-help" className="mt-2 text-xs text-slate-400">
                                        A quick summary to introduce your story.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="image" className="mb-2 block text-sm font-semibold text-slate-700">
                                    Cover image
                                </label>
                                <input
                                    id="image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    aria-invalid={Boolean(errors.image)}
                                    aria-describedby={errors.image ? "image-error" : "image-help"}
                                    {...register("image", {
                                        required: "Image is required",
                                    })}
                                    className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none transition file:mr-4 file:rounded-lg file:border-0 file:bg-rose-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-rose-700 hover:border-rose-300 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                                />
                                {errors.image ? (
                                    <p id="image-error" role="alert" className="mt-2 text-sm text-rose-600">
                                        {errors.image.message}
                                    </p>
                                ) : (
                                    <p id="image-help" className="mt-2 text-xs text-slate-400">
                                        Choose a JPEG, PNG, or WebP image.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="content" className="mb-2 block text-sm font-semibold text-slate-700">
                                    Your story
                                </label>
                                <textarea
                                    id="content"
                                    rows={12}
                                    placeholder="Start writing your post..."
                                    aria-invalid={Boolean(errors.content)}
                                    aria-describedby={errors.content ? "content-error" : "content-help"}
                                    {...register("content", {
                                        required: "Content is required",
                                        minLength: {
                                            value: 50,
                                            message: "Your story must be at least 50 characters",
                                        },
                                        maxLength: {
                                            value: 10000,
                                            message: "Your story must be under 5000 characters",
                                        },
                                    })}
                                    className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                                />
                                {errors.content ? (
                                    <p id="content-error" role="alert" className="mt-2 text-sm text-rose-600">
                                        {errors.content.message}
                                    </p>
                                ) : (
                                    <p id="content-help" className="mt-2 text-xs text-slate-400">
                                        Write at least 50 characters to tell your story.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-slate-400">You can review your post after creating it.</p>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="inline-flex items-center justify-center rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-200 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSubmitting ? "Creating post..." : "Create post"}
                                {!isSubmitting && <span aria-hidden="true" className="ml-2">→</span>}
                            </button>
                        </div>
                    </form>

                    <aside className="rounded-2xl border border-rose-100 bg-rose-50/70 p-5">
                        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg shadow-sm" aria-hidden="true">
                            ✦
                        </div>
                        <h2 className="font-semibold text-slate-900">A few quick tips</h2>
                        <ul className="mt-4 space-y-4 text-sm leading-6 text-slate-600">
                            <li>
                                <span className="mb-1 block font-medium text-slate-800">Make the title count</span>
                                A specific title helps readers know what to expect.
                            </li>
                            <li>
                                <span className="mb-1 block font-medium text-slate-800">Choose a great cover</span>
                                Use a clear image that fits the story you’re telling.
                            </li>
                            <li>
                                <span className="mb-1 block font-medium text-slate-800">Give it a final read</span>
                                Check the details and your story before creating the post.
                            </li>
                        </ul>
                    </aside>
                </div>
            </div>
        </>

    );
};

export default CreateBlog;
