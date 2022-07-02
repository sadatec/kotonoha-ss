const functions = require('firebase-functions')
const admin = require('firebase-admin')
const cors = require("cors")({ origin: true })

exports.createUsers = functions.https.onRequest(async (req, res) => {
  cors(req, res, async () => {
    const loginIdList = req.body.data.loginIdList
    if (!loginIdList) {
      res.status(500).send("Bad request")
      return
    }

    const batch = admin.firestore().batch()

    for (const loginId of loginIdList) {
      try {
        // ユーザ作成
        const user = await admin
          .auth()
          .createUser({
            displayName: loginId,
            email: loginId + '@shadowing-saver.com',
            password: loginId.split('@')[0],  //初期パスワードはloginIdの@の前
          })

        // firestoreのバッチに登録
        const documentRef = admin.firestore().collection('users').doc(user.uid)
        batch.set(documentRef, {
          auth_uid: user.uid,
          uid: loginId,
          isAgreed: false,
          updated_at: admin.firestore.FieldValue.serverTimestamp(),
          created_at: admin.firestore.FieldValue.serverTimestamp(),
        })
      } catch(e) {
        console.log(e)
      }
    }

    try {
      await batch.commit()
      res.status(200).json({
        data: {
          message: "Users successfully created."
        }
      })
    } catch(e) {
      res.status(500).send(e)
    } 
  })
})
