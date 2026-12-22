import React from 'react'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server';


export const GET = async () => {
    const cookieStore = await cookies();
    cookieStore.delete("token")
    return NextResponse.json({
        message: "Logout successFully"
    })
}