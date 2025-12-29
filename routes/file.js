import { Router } from 'express'
import { default as fileController } from '../controllers/fileController.js'
import { isAuth } from '../controllers/authController.js'
const file = Router()

file.get('{/:fileName}', isAuth, fileController.getFile)
file.post('{/:fileName/delete}', isAuth, fileController.deleteFile)
file.post('{/:fileName/download}', isAuth, fileController.downloadFile)

export default file