import 'dotenv/config'
import path from 'node:path'
import express from 'express'
import session from 'express-session'
import { PrismaSessionStore } from '@quixo3/prisma-session-store'
import { prisma } from './lib//prisma.js'
import passport from 'passport'
import initialisePassport from './lib/passport.js'
import flash from 'connect-flash'

// const pool = require('./db/pool')
import indexRoute from './routes/index.js'
// const signUpRoute = require('./routes/sign-up')
// const logInRoute = require('./routes/log-in')
// const postsRoute = require('./routes/posts')
// const memberRoute = require('./routes/membership')
// const profileRoute = require('./routes/profile')

const app = express()
// app.use(express.static(path.join(__dirname, 'public')))
// app.set('views', path.join(__dirname, 'views'))
app.set('view engine', 'ejs')
app.use(express.urlencoded({ extended: false }))

initialisePassport()
app.use(session({ 
    store: new PrismaSessionStore(
        prisma,
        {
            checkPeriod: 2 * 60 * 1000,
            dbRecordIdIsSessionId: true,
            dbRecordIdFunction: undefined
        }
    ),
    secret: process.env.SECRET || 'fallback', 
    resave: true,
    saveUninitialized: true,
    cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 }
}))
app.use(passport.session())
app.use(flash())

app.use((req, res, next) => {
  res.locals.user = req.user
  next()
})

app.use('/', indexRoute)
// app.use('/sign-up', signUpRoute)
// app.use('/log-in', logInRoute)
// app.use('/posts', postsRoute)
// app.use('/membership', memberRoute)
// app.use('/profile', profileRoute)

app.listen(8080, (error) => {
    if (error) {
        throw error
    }
    console.log('app listening on port 8080')
})