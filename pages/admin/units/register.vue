<template>
  <v-row justify="center" align="center">
    <v-col cols="12" sm="10" md="10">
      <div class="my-5">
        <a link @click="onClickGoBack">一覧に戻る</a>
        <div style="color: red">
          ※このページはv1形式のユニット登録画面です。
          <a link @click="$router.push('/admin/units/v2/register')">
            v2形式のユニット登録はこちら
          </a>
        </div>
      </div>
      <div class="my-10">
        ユニットとユーザID、提示音声IDの対応関係を以下のcsvファイルに記入しアップロードして下さい。(ファイルには記入例が含まれています。)
        <v-row class="mt-5">
          <v-col align="center">
            <v-btn color="primary" @click="onClickDownloadBtn">
              csvファイル
              <v-icon>mdi-file-download</v-icon>
            </v-btn>
          </v-col>
        </v-row>
      </div>
      <CsvFileLoader ref="fileLoader"> </CsvFileLoader>
      <v-row>
        <v-col align="center">
          <v-btn
            color="primary"
            :disabled="isRegistering"
            :loading="isRegistering"
            @click="onClickRegisterBtn"
          >
            登録
          </v-btn>
        </v-col>
      </v-row>
      <v-data-table
        :headers="headers"
        :items="relationList"
        :search="search"
        class="elevation-1 my-5"
      >
        <template #top>
          <v-toolbar flat>
            <v-toolbar-title>登録する提示音声一覧</v-toolbar-title>
            <v-spacer></v-spacer>
            <v-text-field
              v-model="search"
              append-icon="mdi-magnify"
              label="検索"
              hide-details
            ></v-text-field>
          </v-toolbar>
        </template>
      </v-data-table>
    </v-col>
  </v-row>
</template>

<script>
import CsvFileLoader from '~/components/CsvFileLoader'
export default {
  layout: 'admin',
  middleware: 'redirector',
  components: {
    CsvFileLoader,
  },
  data() {
    return {
      isRegistering: false,
      isMounted: false,
      headers: [
        { text: 'ユニット名', value: 'unitName' },
        { text: 'ユーザID', value: 'uid' },
        { text: 'シャドーパターン', value: 'shadowPattern' },
        { text: 'モデルIDリスト', value: 'modelIds' },
      ],
      search: null,
    }
  },
  computed: {
    relationList() {
      if (!this.isMounted) {
        return []
      }
      return this.$refs.fileLoader.items
    },
  },
  mounted() {
    this.$nuxt.$emit('setTitle', 'ユニット新規登録')
    this.isMounted = true
  },
  methods: {
    onClickGoBack() {
      this.$router.push('/admin/units')
    },
    async onClickRegisterBtn() {
      this.isRegistering = true
      try {
        this.validate(this.relationList)
        await this.createUnits(this.relationList)
        this.$router.push('/admin/units')
      } catch (e) {
        alert(e)
        this.isRegistering = false
      }
    },
    validate(relationList) {
      relationList.forEach((relation, index) => {
        if (
          !(
            relation.unitName &&
            relation.uid &&
            relation.shadowPattern &&
            relation.modelIds
          )
        ) {
          throw new Error(`対応関係が不正です。\n
          ユニット名：${relation.unitName}\n
          ユーザID：${relation.uid}\n
          シャドーパターン：${relation.shadowPattern}\n
          モデルID：${relation.modelIds}`)
        }
        if (
          relation.shadowPattern.includes('+') ||
          relation.modelIds.includes('+')
        ) {
          throw new Error(`ver 2.0の形式になっています。\n
          ユニット名：${relation.unitName}\n
          ユーザID：${relation.uid}\n
          シャドーパターン：${relation.shadowPattern}\n
          モデルID：${relation.modelIds}`)
        }
      })
    },
    async createUnits(relationList) {
      const batch = this.$fire.firestore.batch()
      const documentSnap = await this.$fire.firestore
        .collection('settings')
        .doc('index')
        .get()
      const unitIndex = documentSnap.data().unit_index
      relationList.forEach((relation, index) => {
        const unitName = relation.unitName
        const uid = relation.uid
        const shadowPattern = relation.shadowPattern.split('-')
        const modelIds = relation.modelIds.split(',')
        const documentRef = this.$fire.firestore
          .collection('units')
          .doc(`${uid}_${unitName}`)
        batch.set(documentRef, {
          unitName,
          uid,
          shadowPattern,
          modelIds,
          id: unitIndex + (index + 1),
          docId: documentRef.id,
          shadowStage: 1,
          modelIndex: 0,
          isDone: false,
          updated_at: this.$fireModule.firestore.FieldValue.serverTimestamp(),
          created_at: this.$fireModule.firestore.FieldValue.serverTimestamp(),
        })
      })
      await batch.commit()
      await this.$fire.firestore
        .collection('settings')
        .doc('index')
        .update({ unit_index: unitIndex + relationList.length })
    },
    async onClickDownloadBtn() {
      const storageRef = this.$fire.storage.ref().child('template/relation.csv')
      try {
        const storageUrl = await storageRef.getDownloadURL()
        const xhr = new XMLHttpRequest()
        xhr.responseType = 'blob'
        xhr.onload = () => {
          const blob = xhr.response
          const blobUrl = URL.createObjectURL(blob, { type: 'text/csv' })
          const a = document.createElement('a')
          a.href = blobUrl
          a.download = `relation.csv`
          a.click()
        }
        xhr.open('GET', storageUrl)
        xhr.send()
      } catch (e) {
        alert(e.message)
      }
    },
  },
}
</script>
