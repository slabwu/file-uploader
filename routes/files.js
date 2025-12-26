import { Router } from 'express'
import { default as file } from '../controllers/fileController.js'
import { isAuth } from '../controllers/authController.js'
const index = Router()

index.get('/', isAuth, file.getFiles)
index.post('/', isAuth, file.uploadFile)

export default index