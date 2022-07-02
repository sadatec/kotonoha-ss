const functions = require('firebase-functions')
const admin = require('firebase-admin')
const cors = require("cors")({ origin: true })

exports.deleteUsers = functions.https.onRequest(async (req, res) => {
  cors(req, res, async () => {
    const authUidList = req.body.data.authUidList
    if (!authUidList) {
      res.status(500).send("Bad request")
      return
    }
    // ユーザ削除
    await admin.auth().deleteUsers(authUidList)

    const batch = admin.firestore().batch()
    for (const authUid of authUidList) {
      try {
        // firestoreのバッチに登録
        const documentRef = admin.firestore().collection('users').doc(authUid)
        batch.delete(documentRef)
      } catch(e) {
        console.log(e)
      }
    }

    try {
      await batch.commit()
      res.status(200).json({
        data: {
          message: "Users successfully deleted."
        }
      })
    } catch(e) {
      res.status(500).send(e)
    }
  })
})
