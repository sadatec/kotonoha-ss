const functions = require('firebase-functions')
const admin = require('firebase-admin')
const cors = require("cors")({ origin: true })

exports.resetPassword = functions.https.onRequest(async (req, res) => {
  cors(req, res, async () => {
    const user = req.body.data.user
    if (!user) {
      res.status(500).send("Bad request")
      return
    }
    // パスワードリセット
    try {
      await admin.auth()
        .updateUser(user.auth_uid, {
          password: user.uid
        })
      res.status(200).json({
        data: {
          message: "Password successfully reset."
        }
      })
    } catch(e) {
      res.status(500).send(e)
    }
  })
})
