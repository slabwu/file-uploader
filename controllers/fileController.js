import 'dotenv/config'
import multer from 'multer'
import fs from 'fs/promises'
import path from 'path'
import { prisma } from '../lib//prisma.js'
import streamifier from 'streamifier'
import { v2 as cloudinary } from 'cloudinary'
import https from 'https'

const KB = 1024
const MB = 1024 * 1024

const storage = multer.memoryStorage()
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * MB }
 })
const uploadsDir = path.join(process.cwd(), 'uploads')

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
})





async function uploadToCloud(buffer) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'uploads',
                resource_type: 'auto'
            },
            (error, result) => {
                if (error) return reject(error)
                resolve(result)
            }
        )

        streamifier.createReadStream(buffer).pipe(stream)
    })
}

function formatFileSize(bytes) {
    return bytes > MB ? 
        Math.round(bytes / MB) + ' MB' :
        Math.round(bytes / KB) + ' KB' ;
}

async function getFolderId(ownerId, name = 'root') {
    const { id : folderId } = await prisma.folder.findFirst({
        where: {
            ownerId: ownerId,
            name: name
        },
        select: { id: true }
    })

    return folderId
}

async function getFileId(ownerId, name) {
    const { id : folderId } = await prisma.file.findFirst({
        where: {
            ownerId: ownerId,
            name: name
        },
        select: { id: true }
    })

    return folderId
}

async function getFile(req, res) {
    const file = await prisma.file.findFirst({
        where: {
            name: req.params.fileName,
            ownerId: req.user.id
        }
    })
    file.size = formatFileSize(file.size) 
    console.log(file)
    res.render('file', { file: file })
}

async function getFiles(req, res) {
    const folderId = await getFolderId(req.user.id, req.params.folder)
    const files = await prisma.file.findMany({
        where: { parentId: folderId }
    })
    const folders = await prisma.folder.findMany({
        where: { parentId: folderId }
    })
    console.log(files, folders)
    console.log(req.params.folder)
    res.render('folder', { files: files, folders: folders, folder: req.params.folder })
}

const uploadFile = [
    upload.single('file'),
    async (req, res) => {
        const upload = await uploadToCloud(req.file.buffer)
        const folderId = await getFolderId(req.user.id, req.params.folder)

        await prisma.file.create({
            data: {
                name: req.file.originalname,
                size: req.file.size,
                source: upload.secure_url,
                parentId: folderId,
                ownerId: req.user.id
            }
        })
        getFiles(req, res)
    }
]

async function downloadFile(req, res) {
    const file = await prisma.file.findFirst({
        where: {
            name: req.params.fileName,
            ownerId: req.user.id
        }
    })
    const url = file.source
    console.log('FILE: ', file, url)
    let exReq = https.request(url, (exRes) => {
        res.setHeader('content-disposition', 'attachement; filename=' + file.name)
        exRes.pipe(res)
    })
    exReq.end()
}

async function deleteFile(req, res) {
    const fileId = await getFileId(req.user.id, req.params.fileName)
    await prisma.file.delete({
        where: { id: fileId }
    })
    getFiles(req, res)
}

async function addFolder(req, res) {
    const folderId = await getFolderId(req.user.id, req.params.folder)
    await prisma.folder.create({
        data: {
            name: req.body.folderName,
            parentId: folderId,
            ownerId: req.user.id
        }
    })
    getFiles(req, res)
}

const fileController = {
    getFiles,
    getFile,
    uploadFile,
    downloadFile,
    deleteFile,
    addFolder
}

export default fileController