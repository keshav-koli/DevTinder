const express = require('express')
const { testConnection } = require('./config/database')
const profileRouter = require('./routes/profileRouter')
const authRouter = require('./routes/authRouter')
// const cookieParse = require('cookie-parser');
const requestRouter = require('./routes/requestRouter');
const userRouter = require('./routes/userRouter');
const cors=require('cors');

const app = express();
app.use(express.json())
app.use(cors({
    origin:'http://localhost:5173',
    credentials:true,
}))
// app.use(cookieParse())

app.use('/', authRouter)
app.use('/', profileRouter)
app.use('/', requestRouter)
app.use('/', userRouter)


testConnection().then((res) => {
    console.log("connection successfull");
    app.listen('7777', () => {
        console.log("server listening successfully");
    })

}).catch(() => {
    console.log("error in connecting ");
})

