const createUsers = require('./createUsers')
const deleteUsers = require('./deleteUsers')
const resetPassword = require('./resetPassword')
const getRefCode = require('./getRefCode')
const admin = require('firebase-admin')
admin.initializeApp()
exports.createUsers = createUsers.createUsers
exports.deleteUsers = deleteUsers.deleteUsers
exports.resetPassword = resetPassword.resetPassword
exports.getRefCode = getRefCode.getRefCode
