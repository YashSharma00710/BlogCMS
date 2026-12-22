import React from 'react'
import mongoose from 'mongoose'
import { error } from 'console';

export const Connectdb = () => {
    try {
        let connString=process.env.MONGODB_CONN_STRING;
        if(!connString){
            throw new Error("There is no connection String available");
        }
        let conn=mongoose.connect(connString)
        console.log("You are connected to Database !")
    } catch (error) {
        if(error instanceof Error) console.log(error.message)
    }

}