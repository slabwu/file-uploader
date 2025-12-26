import multer from 'multer'
import fs from 'fs/promises'
import path from 'path'
import { prisma } from '../lib//prisma.js'

const KB = 1024
const MB = 1024 * 1024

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

function formatFileSize(bytes) {
    return bytes > MB ? 
        Math.round(bytes / MB) + ' MB' :
        Math.round(bytes / KB) + ' KB' ;
}

async function readFiles() {
  const files = await fs.readdir(uploadsDir)

  const fileData = await Promise.all(
    files.map(async (file) => {
        const filePath = path.join(uploadsDir, file)
        const data = await fs.readFile(filePath)

        const stats = await fs.stat(filePath)
        const size = stats.size > MB ? 
            Math.round(stats.size / MB) + ' MB' :
            Math.round(stats.size / KB) + ' KB' ;
        
        return {
            name: file,
            size,
            data
        }
    })
  )

  return fileData
}

async function getFiles(req, res) {
    const files = await readFiles()
    console.log(files)
    res.render('files', { files: files })
}

const uploadFile = [
    upload.single('file'),
    async (req, res) => {
        const { id : parentId } = await prisma.folder.findFirst({
            where: {
                ownerId: req.user.id,
                name: 'root'
            },
            select: { id: true }
        })
        await prisma.file.create({
            data: {
                name: req.file.filename,
                size: req.file.size,
                parentId: parentId
            }
        })
        getFiles(req, res)
    }
]

const fileController = {
    getFiles,
    uploadFile
}

export default fileController