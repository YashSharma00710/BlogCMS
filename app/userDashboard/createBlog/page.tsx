import CreateBlog from '@/components/CreateBlog'
import React from 'react'

const page = () => {
    return (
        <section className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-7">
            <CreateBlog />
        </section>
    )
}

export default page