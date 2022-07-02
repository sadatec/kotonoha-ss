const functions = require('firebase-functions')
const cors = require("cors")({ origin: true })

exports.getRefCode = functions.https.onRequest(async (req, res) => {
  cors(req, res, async () => {
    // パラメータ取得
    const uid = req.body.data.uid
    const unitName = req.body.data.unitName
    const unitId = req.body.data.unitId

    // IDをゼロパディング
    const unitIdPadding = ('00000' + unitId).slice(-5)

    // 日付文字列を作成
    const now = new Date(Date.now() + ((new Date().getTimezoneOffset() + (9 * 60)) * 60 * 1000))
    const date = now.getFullYear().toString().slice(-2)
      + ('0' + (now.getMonth() + 1).toString()).slice(-2)
      + ('0' + now.getDate().toString()).slice(-2)

    // refCodeを生成
    const refCode = `T${unitIdPadding}_${date}_${uid}_${unitName}`

    res.status(200).json({
      data: { refCode }
    })
  })
})
