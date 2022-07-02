<template>
  <v-data-table
    :headers="headers"
    :items="models"
    :search="search"
    class="elevation-1 my-16"
  >
    <template #top>
      <v-toolbar flat>
        <v-toolbar-title>提示音声一覧</v-toolbar-title>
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
          to="/admin/models/register"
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

        <vue-wave-surfer ref="wave"></vue-wave-surfer>
      </v-toolbar>
    </template>

    <template #[`item.updated_at`]="{ item }">
      <span>{{ new Date(item.updated_at.toDate()).toLocaleString() }}</span>
    </template>

    <template #[`item.created_at`]="{ item }">
      <span>{{ new Date(item.created_at.toDate()).toLocaleString() }}</span>
    </template>

    <template #[`item.actions`]="{ item }">
      <v-icon v-if="!isPlaying" @click="play(item.file_key)"> mdi-play </v-icon>
      <v-icon v-else @click="stop()"> mdi-stop </v-icon>
      <v-icon small @click="download(item)">mdi-download</v-icon>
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
      { text: '提示音声ID', value: 'id' },
      { text: 'タイトル', value: 'title' },
      { text: 'ヒント', value: 'hint' },
      { text: 'テキスト', value: 'text' },
      { text: 'ファイルキー', value: 'file_key' },
      { text: '更新日時', value: 'updated_at' },
      { text: '作成日時', value: 'created_at' },
      { text: '操作', value: 'actions', sortable: false },
    ],
    search: '',
    models: [],
    selectedIndex: -1,
    selectedItem: {},
    isPlaying: false,
  }),
  computed: {
    deleteMessage() {
      return `ID${this.selectedItem.id}の提示音声を削除します。よろしいですか。`
    },
    player() {
      return this.$refs.wave.waveSurfer
    },
  },
  mounted() {
    this.$nuxt.$emit('setTitle', '提示音声管理')
    this.$fire.firestore
      .collection('models')
      .get()
      .then((snapshot) => {
        this.models = snapshot.docs.map((doc) => {
          return doc.data()
        })
      })
    this.player.on('ready', () => {
      this.player.play()
    })
    this.player.on('finish', () => {
      this.isPlaying = false
    })
  },
  methods: {
    openDeleteDialog(item) {
      this.selectedIndex = this.models.indexOf(item)
      this.selectedItem = Object.assign({}, item)
      this.$refs.confirm.open()
    },
    async confirmDelete() {
      try {
        await this.$fire.storage
          .ref()
          .child(this.models[this.selectedIndex].file_key)
          .delete()
      } catch (e) {
        alert(e)
      }
      await this.$fire.firestore
        .collection('models')
        .doc(this.models[this.selectedIndex].docId)
        .delete()

      this.models.splice(this.selectedIndex, 1)
      this.$refs.confirm.close()
    },
    async play(fileKey) {
      this.isPlaying = true
      const storageRef = this.$fire.storage.ref().child(fileKey)
      try {
        const audioUrl = await storageRef.getDownloadURL()
        this.player.load(audioUrl)
      } catch (e) {
        this.isPlaying = false
        alert(e.message)
      }
    },
    stop() {
      this.player.stop()
      this.isPlaying = false
    },
    async download(item) {
      const storageRef = this.$fire.storage.ref().child(item.file_key)
      try {
        const audioUrl = await storageRef.getDownloadURL()
        const xhr = new XMLHttpRequest()
        xhr.responseType = 'blob'
        xhr.onload = () => {
          const blob = xhr.response
          const blobUrl = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = blobUrl
          a.download = item.file_key.split('/')[1]
          a.click()
        }
        xhr.open('GET', audioUrl)
        xhr.send()
      } catch (e) {
        alert(e.message)
      }
    },
  },
}
</script>
