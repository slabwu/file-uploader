import { body } from 'express-validator'
import { prisma }  from './prisma.js'

const user = [
    body('username').trim()
        .notEmpty().withMessage('Username is required.')
        .isLength({ max: 30 }).withMessage('Username must be under 30 characters.'),
        // .custom( async (value, { req }) => {
        //     if (req.user && value === req.user.username) return true
        //     if (await db.usernameTaken(value)) throw new Error()
        //     return true
        // }).withMessage('Username is already taken.'),
    body('password').trim()
        .notEmpty().withMessage('Password is required.')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('confirm').trim()
        .notEmpty().withMessage('This field is required.')
        .custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match.')
]

export default user