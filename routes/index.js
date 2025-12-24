import { Router } from 'express'
import getIndex from '../controllers/indexController.js'
import { default as auth } from '../controllers/authController.js'
const index = Router()

index.get('/', getIndex)
index.get('/sign-up', auth.getSignUp)
index.post('/sign-up', auth.postSignUp)
index.get('/log-in', auth.getLogIn)
index.post('/log-in', auth.postLogIn)
index.get('/log-out', auth.logOut)

export default index