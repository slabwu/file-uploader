import { Router } from 'express'
// import indexController from '../controllers/indexController'
const index = Router()

index.get('/', (req, res) => {res.render('index')})
index.get('/yo', (req, res) => {res.send('Yo!')})

export default index