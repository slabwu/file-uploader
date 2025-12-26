import { Router } from 'express'
import { default as fileController } from '../controllers/fileController.js'
import { isAuth } from '../controllers/authController.js'
const folder = Router()

folder.get('{/:folder}', isAuth, fileController.getFiles)
folder.post('{/:folder}', isAuth, fileController.uploadFile)

export default folder