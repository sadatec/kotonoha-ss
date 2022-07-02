<template>
  <v-data-table
    :headers="headers"
    :items="users"
    :search="search"
    class="elevation-1 my-16"
  >
    <template #top>
      <v-toolbar flat>
        <v-toolbar-title>ユーザ一覧</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-text-field
          v-model="search"
          append-icon="mdi-magnify"
          label="検索"
          hide-details
        ></v-text-field>
        <v-btn
          color="primary"
          dark
          class="mb-2 mr-2"
          to="/admin/users/register"
        >
          新規登録
        </v-btn>

        <ConfirmDialog
          ref="confirm"
          title="削除確認"
          :message="deleteMessage"
          button-message="削除"
          color="error"
          @confirm="confirmDelete"
        >
        </ConfirmDialog>
      </v-toolbar>
    </template>

    <template #[`item.updated_at`]="{ item }">
      <span>{{ new Date(item.updated_at.toDate()).toLocaleString() }}</span>
    </template>

    <template #[`item.created_at`]="{ item }">
      <span>{{ new Date(item.created_at.toDate()).toLocaleString() }}</span>
    </template>

    <template #[`item.passwordReset`]="{ item }">
      <v-btn color="primary" @click="onClickResetPasswordBtn(item)">
        リセット
      </v-btn>
    </template>

    <template #[`item.actions`]="{ item }">
      <!-- <v-icon
        small
        class="mr-2"
        @click="$router.push(`users/edit?id=${item.id}`)"
        >mdi-pencil</v-icon
      > -->
      <v-icon small @click="openDeleteDialog(item)">mdi-delete</v-icon>
    </template>

    <template #no-data> データがありません </template>
  </v-data-table>
</template>

<script>
import ConfirmDialog from '@/components/ConfirmDialog'
export default {
  components: {
    ConfirmDialog,
  },
  layout: 'admin',
  middleware: 'redirector',
  data: () => ({
    headers: [
      // { text: 'システムID', value: 'auth_uid' },
      { text: 'ユーザID', value: 'uid' },
      { text: '更新日時', value: 'updated_at' },
      { text: '作成日時', value: 'created_at' },
      { text: 'パスワードリセット', value: 'passwordReset', sortable: false },
      { text: '操作', value: 'actions', sortable: false },
    ],
    search: '',
    users: [],
    selectedIndex: -1,
    selectedItem: {},
  }),
  computed: {
    deleteMessage() {
      return `${this.selectedItem.uid} のユーザ情報を削除します。よろしいですか。`
    },
  },
  mounted() {
    this.$nuxt.$emit('setTitle', 'ユーザ管理')
    this.users = []
    this.$fire.firestore
      .collection('users')
      .get()
      .then((snapshot) => {
        this.users = snapshot.docs.map((doc) => {
          return doc.data()
        })
      })
  },
  methods: {
    openDeleteDialog(item) {
      this.selectedIndex = this.users.indexOf(item)
      this.selectedItem = Object.assign({}, item)
      this.$refs.confirm.open()
    },
    async confirmDelete() {
      await this.$fire.functions.httpsCallable('deleteUsers')({
        authUidList: [this.users[this.selectedIndex].auth_uid],
      })
      this.users.splice(this.selectedIndex, 1)
      this.$refs.confirm.close()
    },
    onClickResetPasswordBtn(user) {
      this.$fire.functions
        .httpsCallable('resetPassword')({ user })
        .then(() => {
          alert(`${user.uid}のパスワードをリセットしました。`)
        })
        .catch((e) => {
          alert(e)
        })
    },
  },
}
</script>
