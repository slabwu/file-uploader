import passport from 'passport'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib//prisma.js'
import user from '../lib/validator.js'
import { validationResult, matchedData } from 'express-validator'

async function getLogIn(req, res) {
    res.render('log-in', { error: req.flash('error') })
}

const postLogIn = passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/log-in',
    failureFlash: true,
})

async function getSignUp(req, res) {
    res.render('sign-up', { errors: {}, fields: {} })
}

async function signUp(req, res) {
    const errors = validationResult(req)
    let fields = matchedData(req, { onlyValidData: false })

    if (!errors.isEmpty()) {
        return res.status(400).render('sign-up', { errors: errors.mapped(), fields: fields })
    }
    
    fields.password = await bcrypt.hash(fields.password, 10)
    await prisma.user.create({
        data: {
            username: fields.username,
            password: fields.password,
            folders: {
                create: { name: 'root' }
            }
        }
    })

    authController.postLogIn(req, res)
}

const postSignUp = [ user, signUp ]

async function logOut(req, res, next ) {
    req.logout((err) => {
        if (err) return next(err)
        res.redirect('/')
    })
}

export async function isAuth(req, res, next) {
    if (req.isAuthenticated()) {
        next()
    } else {
        res.redirect('/log-in')
    }
}

const authController = {
    getLogIn,
    postLogIn,
    getSignUp,
    postSignUp,
    logOut
}

export default authController