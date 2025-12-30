import { Router } from 'express'
import { default as fileController } from '../controllers/fileController.js'
import { isAuth } from '../controllers/authController.js'
const folder = Router()

folder.get('{/:folder}', isAuth, fileController.getFiles)
folder.post('{/:folder}', isAuth, fileController.uploadFile)
folder.post('{/:folder}/add', isAuth, fileController.addFolder)
folder.post('/:folder/delete', isAuth, fileController.deleteFolder)

export default folder