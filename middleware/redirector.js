export default async function ({ app, store, redirect, route }) {
  // 未認証の場合
  if (store.state.authUser === null) {
    return redirect({ name: 'login', query: route.query })
  }

  const querySnapshot = await app.$fire.firestore
    .collection('settings')
    .doc('admin')
    .get()
  const adminUids = querySnapshot.data().user_ids
  // 一般ユーザかつadminページを開いた時
  if (
    !adminUids.includes(store.state.authUser.uid) &&
    route.name.includes('admin')
  ) {
    return redirect('/login')
  }

  // adminユーザかつ一般ユーザページを開いた時
  if (
    adminUids.includes(store.state.authUser.uid) &&
    !route.name.includes('admin')
  ) {
    return redirect('/admin/users')
  }
}
