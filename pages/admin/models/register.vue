<template>
  <v-row justify="center" align="center">
    <v-col cols="12" sm="10" md="10">
      <div class="my-5">
        <a link @click="onClickGoBack">一覧に戻る</a>
        <div class="my-10">
          登録する提示音声を以下のcsvファイルに記入しアップロードして下さい。(ファイルには記入例が含まれています。)
          <v-row class="mt-5">
            <v-col align="center">
              <v-btn color="primary" @click="onClickDownloadBtn">
                csvファイル
                <v-icon>mdi-file-download</v-icon>
              </v-btn>
            </v-col>
          </v-row>
        </div>
      </div>

      <CsvFileLoader ref="fileLoader"> </CsvFileLoader>
      <FileUploader
        ref="uploader"
        directory="model/"
        file_type="audio/*"
        @selected="onSelectFiles"
      />
      <v-row>
        <v-col align="center">
          <v-btn
            color="primary"
            :disabled="isRegistering || !isUploaded"
            :loading="isRegistering"
            @click="onClickRegisterBtn"
          >
            登録
          </v-btn>
        </v-col>
      </v-row>
      <v-data-table
        :headers="headers"
        :items="model_list"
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
        <template #[`item.isUploaded`]="{ item }">
          <v-icon v-if="item.isUploaded" large left color="green">
            mdi-check-circle
          </v-icon>
          <v-icon v-else large left style="opacity: 0.5">
            mdi-check-circle
          </v-icon>
        </template>
      </v-data-table>
    </v-col>
  </v-row>
</template>

<script>
import CsvFileLoader from '~/components/CsvFileLoader'
import FileUploader from '~/components/FileUploader'

export default {
  components: {
    CsvFileLoader,
    FileUploader,
  },
  layout: 'admin',
  middleware: 'redirector',
  data() {
    return {
      file_list: [],
      isRegistering: false,
      isMounted: false,
      headers: [
        { text: '提示音声ID', value: 'id' },
        { text: 'タイトル', value: 'title' },
        { text: 'ヒント', value: 'hint' },
        { text: 'テキスト', value: 'text' },
        { text: 'ファイルアップロード', value: 'isUploaded', sortable: false },
      ],
      search: null,
    }
  },
  computed: {
    isUploaded() {
      if (!this.isMounted) {
        return false
      }
      if (this.$refs.uploader.progresses.length === 0) {
        return false
      }
      return this.$refs.uploader.progresses.every(
        (progress) => progress === 100
      )
    },
    model_list() {
      if (!this.isMounted) {
        return []
      }
      return this.$refs.fileLoader.items
    },
    progresses() {
      if (!this.isMounted) {
        return []
      }
      return this.$refs.uploader.progresses
    },
  },
  watch: {
    progresses(newProgresses) {
      newProgresses.forEach((progress, index) => {
        if (progress === 100) {
          this.model_list = this.model_list.map((model) => {
            if (this.file_list[index].split('.')[0] === model.id) {
              return (model.isUploaded = true)
            }
            return model
          })
        }
      })
    },
  },
  mounted() {
    this.$nuxt.$emit('setTitle', '提示音声新規登録')
    this.isMounted = true
  },
  methods: {
    onClickGoBack() {
      this.$router.push('/admin/models')
    },
    onSelectFiles() {
      this.$refs.uploader.currentFiles.forEach((file) => {
        this.file_list.push(file.name)
      })
    },
    async onClickRegisterBtn() {
      this.isRegistering = true
      try {
        await this.writeToFirestore()
        this.$router.push('/admin/models')
      } catch (e) {
        alert(e)
        this.isRegistering = false
      }
    },
    async writeToFirestore() {
      for (const model of this.model_list) {
        if (!model.isUploaded) {
          throw new Error(`${model.id}の音声がアップロードされていません！`)
        }
      }
      const batch = this.$fire.firestore.batch()

      this.model_list.forEach((model) => {
        // |で区切ってオブジェクトの配列alignmentに格納する
        const alignment = []
        let textConcat = ''
        const textSplited = model.text.split('|')
        for (let i = 0; i < textSplited.length; i = i + 2) {
          if (Number.isNaN(Number(textSplited[i]))) {
            throw new TypeError(`テキストの形式が正しくありません!!\n${model}`)
          }
          alignment.push({
            timeSec: Number(textSplited[i]),
            text: textSplited[i + 1],
          })
          textConcat += textSplited[i + 1]
        }
        // バッチに書き込むデータをセットする
        const documentRef = this.$fire.firestore
          .collection('models')
          .doc(model.id)
        batch.set(documentRef, {
          id: model.id,
          text: textConcat,
          alignment,
          title: model.title,
          hint: model.hint,
          file_key: 'model/' + model.id + '.wav',
          updated_at: this.$fireModule.firestore.FieldValue.serverTimestamp(),
          created_at: this.$fireModule.firestore.FieldValue.serverTimestamp(),
        })
      })
      await batch.commit()
    },
    async onClickDownloadBtn() {
      const storageRef = this.$fire.storage.ref().child('template/model.csv')
      try {
        const storageUrl = await storageRef.getDownloadURL()
        const xhr = new XMLHttpRequest()
        xhr.responseType = 'blob'
        xhr.onload = () => {
          const blob = xhr.response
          const blobUrl = URL.createObjectURL(blob, { type: 'text/csv' })
          const a = document.createElement('a')
          a.href = blobUrl
          a.download = `model.csv`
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
