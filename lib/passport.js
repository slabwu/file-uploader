import passport from 'passport'
import passportLocal from 'passport-local'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma.js'
const LocalStrategy = passportLocal.Strategy

export default function initialisePassport() {
    passport.use(
        new LocalStrategy(async (username, password, done) => {
            try {
                const user = await prisma.user.findUnique({ where: { username } })

                if (!user) return done(null, false, { message: 'Incorrect username' })

                const match = await bcrypt.compare(password, user.password)
                if (!match) return done(null, false, { message: 'Incorrect password' })

                delete user.password
                return done(null, user)
            } catch (err) {
                return done(err)
            }
        })
    )

    passport.serializeUser((user, done) => {
        done(null, user.id)
    })

    passport.deserializeUser(async (id, done) => {
        try {
            const user = await prisma.user.findUnique({ where: { id } })
            done(null, user)
        } catch (err) {
            done(err)
        }
    })
}