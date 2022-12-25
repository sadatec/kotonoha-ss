<template>
  <v-data-table
    v-model="checked"
    item-key="file_key"
    :headers="headers"
    :items="records"
    :search="search"
    :loading="isLoading"
    show-select
    :footer-props="{ 'items-per-page-options': [10, 50, 100, 300, 500, 1000] }"
    class="elevation-1 my-16"
    @pagination="currentItems"
  >
    <template #top>
      <v-toolbar flat>
        <v-toolbar-title class="mr-8">録音音声一覧</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn
          :disabled="checked.length === 0"
          color="primary"
          class="mb-2 mr-2"
          @click="downloadChecked"
        >
          選択済みの{{ checked.length }}件をダウンロードする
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
        <vue-wave-surfer ref="wave" style="display: none"></vue-wave-surfer>
      </v-toolbar>
      <v-container>
        <v-row>
          <v-col cols="12" lg="4">
            <v-text-field v-model="startDate" label="検索開始日" readonly>
              <template #append-outer>
                <date-picker v-model="startDate" />
              </template>
            </v-text-field>
          </v-col>
          <v-col cols="12" lg="4">
            <v-text-field v-model="endDate" label="検索終了日" readonly>
              <template #append-outer>
                <date-picker v-model="endDate" />
              </template>
            </v-text-field>
          </v-col>
          <v-col cols="12" lg="4">
            <v-select
              v-model="limit"
              :items="limitSelection"
              label="件数リミット"
            ></v-select>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" lg="4">
            <v-text-field
              v-model="key_userid"
              label="ユーザID(前方一致検索)"
              hide-details
            >
              <template #append-outer>
                <v-btn :disabled="false" color="primary" @click="SearchUserId"
                  >検索</v-btn
                >
              </template>
            </v-text-field>
          </v-col>
          <v-col cols="12" lg="6" coffset-lg="6">
            ユーザIDが指定されているときは日付範囲は無効です
          </v-col>
        </v-row>
      </v-container>
      <v-container>
        <v-text-field
          v-model="search"
          append-icon="mdi-magnify"
          label="検索（上記条件で取得したデータの中から検索します）"
          hide-details
        ></v-text-field>
      </v-container>
      <v-container v-if="records.length >= limit" style="color: red">
        件数リミット以上のデータが存在します。
      </v-container>
      <v-container v-if="records.length < limit" style="color: blue">
        {{ retrievedmessage }}
      </v-container>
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

    <template #no-data>
      <div v-if="selected_user_id !== null && selected_content_id !== null">
        データがありません
      </div>
      <div v-else>ユーザ名とコンテンツ名を指定して下さい</div>
    </template>
  </v-data-table>
</template>

<script>
import ConfirmDialog from '@/components/ConfirmDialog'
import DatePicker from '@/components/DatePicker'
export default {
  components: {
    ConfirmDialog,
    DatePicker,
  },
  layout: 'admin',
  middleware: 'redirector',
  data: () => ({
    headers: [
      { text: 'ユーザID', value: 'uid' },
      { text: 'ユニット名', value: 'unitName' },
      { text: '提示音声ID', value: 'modelId' },
      { text: 'テキスト', value: 'text' },
      { text: 'ファイルキー', value: 'file_key' },
      { text: '更新日時', value: 'updated_at' },
      { text: '作成日時', value: 'created_at' },
      { text: '操作', value: 'actions', sortable: false },
    ],
    search: '',
    checked: [],
    selectedIndex: -1,
    selectedItem: {},
    selected_user_id: null,
    selected_content_id: null,
    records: [],
    file_list: [],
    isPlaying: false,
    isLoading: true,
    limit: 10000,
    limitSelection: [1, 50, 100, 500, 1000, 5000, 10000],
    startDate: new Date().toISOString().substr(0, 10),
    endDate: new Date().toISOString().substr(0, 10),
    startAt: null,
    endAt: null,
    key_userid: '',
    retrievedmessage: '',
  }),
  computed: {
    deleteMessage() {
      return `${this.selectedItem.file_key} を削除します。よろしいですか。`
    },
    player() {
      return this.$refs.wave.waveSurfer
    },
  },
  watch: {
    /* eslint-disable object-shorthand */
    startDate: function () {
      this.reloadData()
    },
    endDate: function () {
      this.reloadData()
    },
    limit: function () {
      this.reloadData()
    },
    /* eslint-enable object-shorthand */
  },
  mounted() {
    this.$nuxt.$emit('setTitle', '録音音声管理')
    this.reloadData()
    this.player.on('ready', () => {
      this.player.play()
    })
    this.player.on('finish', () => {
      this.isPlaying = false
    })
  },
  methods: {
    SearchUserId() {
      this.reloadData()
    },
    currentItems(value) {
      this.retrievedmessage =
        String(this.records.length) +
        '件取得しました。' +
        String(value.itemsLength) +
        '件が表示対象になりました。'
    },
    queryNoKey() {
      this.$fire.firestore
        .collection('records')
        .orderBy('created_at')
        .startAt(this.startAt)
        .endAt(this.endAt)
        .limit(Math.min(this.limit, 10000))
        .get()
        .then((snapshot) => {
          this.records = snapshot.docs.map((doc) => {
            return doc.data()
          })
          this.isLoading = false
        })
    },
    queryKeyUserId() {
      this.$fire.firestore
        .collection('records')
        .where('uid', '>=', this.key_userid)
        .where('uid', '<', this.key_userid + '\uF8FF')
        .limit(Math.min(this.limit, 10000))
        .get()
        .then((snapshot) => {
          this.records = snapshot.docs.map((doc) => {
            return doc.data()
          })
          this.isLoading = false
        })
    },
    reloadData() {
      this.startAt =
        this.startDate === null
          ? this.$fireModule.firestore.Timestamp.now()
          : this.$fireModule.firestore.Timestamp.fromDate(
              new Date(this.startDate + 'T00:00:00')
            )
      this.endAt =
        this.endDate === null
          ? this.$fireModule.firestore.Timestamp.now()
          : this.$fireModule.firestore.Timestamp.fromDate(
              new Date(this.endDate + 'T23:59:59.999')
            )
      if (this.key_userid === '') {
        this.queryNoKey()
      } else {
        this.queryKeyUserId()
      }
    },
    openDeleteDialog(item) {
      this.selectedIndex = this.records.indexOf(item)
      this.selectedItem = Object.assign({}, item)
      this.$refs.confirm.open()
    },
    async confirmDelete() {
      await this.$fire.storage
        .ref()
        .child(this.records[this.selectedIndex].file_key)
        .delete()
      await this.$fire.firestore
        .collection('records')
        .doc(this.records[this.selectedIndex].docId)
        .delete()
      this.records.splice(this.selectedIndex, 1)
      this.$refs.confirm.close()
    },
    closeDelete() {
      this.dialogDelete = false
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
    downloadChecked() {
      for (const checkedRecord of this.checked) {
        this.download(checkedRecord)
      }
    },
  },
}
</script>
