<template>
  <v-data-table
    :headers="headers"
    :items="units"
    :search="search"
    :multi-sort="true"
    class="elevation-1 my-16"
    @pagination="currentItems"
  >
    <template #top>
      <v-toolbar flat>
        <v-toolbar-title>ユニット一覧</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          dark
          class="mb-2 mr-2"
          to="/admin/units/v2/register"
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
      <v-container v-if="units.length >= limit" style="color: red">
        件数リミット以上のデータが存在します。
      </v-container>
      <v-container v-if="units.length < limit" style="color: blue">
        {{ retrievedmessage }}
      </v-container>
    </template>
    <template #[`item.shadowPattern`]="{ item }">
      <span>{{
        item.version && item.version === 'v2'
          ? item.shadowPattern.join('+')
          : item.shadowPattern.join(',')
      }}</span>
    </template>

    <template #[`item.modelIds`]="{ item }">
      <span>{{
        item.version && item.version === 'v2'
          ? item.modelIds.join('+')
          : item.modelIds.join(',')
      }}</span>
    </template>

    <!-- v1はversion情報を持たないため -->
    <template #[`item.version`]="{ item }">
      <span>{{ item.version ? item.version : 'v1' }}</span>
    </template>

    <template #[`item.updated_at`]="{ item }">
      <span>{{ new Date(item.updated_at.toDate()).toLocaleString() }}</span>
    </template>

    <template #[`item.created_at`]="{ item }">
      <span>{{ new Date(item.created_at.toDate()).toLocaleString() }}</span>
    </template>

    <template #[`item.status`]="{ item }">
      <span>{{ item.isDone === true ? '完了' : '' }}</span>
    </template>

    <template #[`item.actions`]="{ item }">
      <v-icon small @click="openDeleteDialog(item)">mdi-delete</v-icon>
    </template>

    <template #no-data> データがありません </template>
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
      { text: 'ユニットID', value: 'id' },
      { text: 'ユニット名', value: 'unitName' },
      { text: 'ユーザID', value: 'uid' },
      { text: '進捗', value: 'status', sortable: false },
      { text: 'シャドーパターン', value: 'shadowPattern' },
      { text: 'モデルIDリスト', value: 'modelIds' },
      { text: 'version', value: 'version' },
      { text: '更新日時', value: 'updated_at' },
      { text: '作成日時', value: 'created_at' },
      { text: '操作', value: 'actions', sortable: false },
    ],
    search: '',
    units: [],
    selectedIndex: -1,
    selectedItem: {},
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
      return `ユーザー${this.selectedItem.uid} のユニット「${this.selectedItem.unitName}」を削除します。よろしいですか。`
    },
  },
  watch: {
    /* eslint-disable object-shorthand */
    startDate: function (newVal, oldVal) {
      this.reloadData()
    },
    endDate: function (newVal, oldVal) {
      this.reloadData()
    },
    limit: function () {
      this.reloadData()
    },
    /* eslint-enable object-shorthand */
  },
  mounted() {
    this.$nuxt.$emit('setTitle', 'ユニット管理')
    this.reloadData()
  },
  methods: {
    SearchUserId() {
      this.reloadData()
    },
    currentItems(value) {
      this.retrievedmessage =
        String(this.units.length) +
        '件取得しました。' +
        String(value.itemsLength) +
        '件が表示対象になりました。'
    },
    queryNoKey() {
      this.$fire.firestore
        .collection('units')
        .orderBy('created_at')
        .startAt(this.startAt)
        .endAt(this.endAt)
        .limit(Math.min(this.limit, 10000))
        .get()
        .then((snapshot) => {
          this.units = snapshot.docs.map((doc) => {
            return doc.data()
          })
          this.isLoading = false
        })
    },
    queryKeyUserId() {
      this.$fire.firestore
        .collection('units')
        .where('uid', '>=', this.key_userid)
        .where('uid', '<', this.key_userid + '\uF8FF')
        .limit(Math.min(this.limit, 10000))
        .get()
        .then((snapshot) => {
          this.units = snapshot.docs.map((doc) => {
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
      this.selectedIndex = this.units.indexOf(item)
      this.selectedItem = Object.assign({}, item)
      this.$refs.confirm.open()
    },
    async confirmDelete() {
      await this.$fire.firestore
        .collection('units')
        .doc(this.units[this.selectedIndex].docId)
        .delete()
      this.units.splice(this.selectedIndex, 1)
      this.$refs.confirm.close()
    },
  },
}
</script>
