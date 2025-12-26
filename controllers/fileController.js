import multer from 'multer'
import fs from 'fs/promises'
import path from 'path'

const storage = multer.diskStorage({
    destination: (req, file, next) => {
        next(null, './uploads')
    },
    filename: (req, file, next) => {
        next(null, file.originalname)
    }
})

const upload = multer({ storage: storage })
const uploadsDir = path.join(process.cwd(), 'uploads')

async function readFiles() {
  const files = await fs.readdir(uploadsDir)

  const fileData = await Promise.all(
    files.map(async (file) => {
      const filePath = path.join(uploadsDir, file)
      const data = await fs.readFile(filePath)
      return {
        filename: file,
        data
      }
    })
  )

  return fileData
}

async function getFiles(req, res) {
    const files = await readFiles()
    console.log(files)
    res.render('files', { files: files || [] })
}

const uploadFile = [
    upload.single('file'),
    (req, res) => {
        getFiles(req, res)
    }
]

const fileController = {
    getFiles,
    uploadFile
}

export default fileController