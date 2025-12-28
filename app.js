import 'dotenv/config'
import express from 'express'
import session from 'express-session'
import { PrismaSessionStore } from '@quixo3/prisma-session-store'
import { prisma } from './lib//prisma.js'
import passport from 'passport'
import initialisePassport from './lib/passport.js'
import flash from 'connect-flash'

import path from 'path'
import { fileURLToPath } from 'url'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.use(express.static(path.join(__dirname, 'public')))
app.set('views', path.join(__dirname, 'views'))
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

import indexRoute from './routes/index.js'
import folderRoute from './routes/folder.js'
import fileRoute from './routes/file.js'

app.use('/', indexRoute)
app.use('/folder', folderRoute)
app.use('/files', fileRoute)

app.listen(8080, (error) => {
    if (error) {
        throw error
    }
    console.log('app listening on port 8080')
})