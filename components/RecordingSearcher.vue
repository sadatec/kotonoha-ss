<template>
  <v-card outlined>
    <v-card-title style="background: #8f76d6; color: white">
      {{ $t('page.recordingSearcher.title') }}
    </v-card-title>
    <v-card-text class="mt-10">
      <v-row justify="center">
        <v-col cols="5" align="center">
          <v-row align="baseline">
            <v-text-field
              v-show="false"
              v-model="refCode"
              class="mr-5"
              :label="$t('page.recordingSearcher.enter')"
              solo
              @keydown.enter="onClickSearchBtn"
            ></v-text-field>
            <!-- <v-btn :disabled="!refCode" @click="onClickSearchBtn"> -->
            <v-btn @click="onClickSearchBtn">
              {{ $t('page.recordingSearcher.search') }}
            </v-btn>
          </v-row>
        </v-col>
      </v-row>
      <vue-wave-surfer ref="wave" style="display: none"></vue-wave-surfer>
      <v-data-table
        v-if="records"
        :headers="headers"
        :items="records"
        class="elevation-0 my-5 mx-10"
        :footer-props="{ 'items-per-page-options': [20, -1] }"
      >
        <template #top>
          {{ $t('page.recordingSearcher.SSS') }}
        </template>
        <template #[`item.fileName`]="{ item }">
          <span>{{ item.file_key.split('/')[1] }}</span>
        </template>
        <template #[`item.updated_at`]="{ item }">
          <span>{{
            item.updated_at
              ? new Date(item.updated_at.toDate()).toLocaleString()
              : ''
          }}</span>
        </template>
        <template #[`item.actions`]="{ item }">
          <div v-if="!item.file_key.includes('pdf')">
            <v-icon v-if="!isPlaying" @click="play(item.file_key)">
              mdi-play
            </v-icon>
            <v-icon v-else @click="stop()"> mdi-stop </v-icon>
          </div>
          <v-icon small @click="download(item)">mdi-download</v-icon>
        </template>
      </v-data-table>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  data: () => ({
    headers: [
      { text: 'user ID', value: 'uid' },
      { text: 'file name', value: 'fileName' },
      { text: 'update time', value: 'updated_at' },
      { text: 'actions', value: 'actions', sortable: false },
    ],
    refCode: null,
    records: null,
    isPlaying: false,
    pdfUrl: null,
  }),
  computed: {
    player() {
      return this.$refs.wave.waveSurfer
    },
  },
  mounted() {
    this.player.on('ready', () => {
      this.player.play()
    })
    this.player.on('finish', () => {
      this.isPlaying = false
    })
  },
  methods: {
    onClickSearchBtn() {
      const getRefCode = document.getElementById('GetRefCode')
      if (!getRefCode) {
        alert(`${this.$t('page.recordingSearcher.notCompleted')}`)
        return
      } else {
        getRefCode.click()
      }
      const refCodeText = document.getElementById('RefCode')
      if (!refCodeText) {
        alert(`${this.$t('page.recordingSearcher.noneError')}`)
        return
      }
      this.refCode = refCodeText.textContent
      this.$fire.firestore
        .collection('records')
        .where('refCode', '==', this.refCode)
        .get()
        .then((snapshot) => {
          if (snapshot.docs.length === 0) {
            alert(`${this.$t('page.recordingSearcher.noneError')}`)
            this.records = null
            return
          }
          this.records = snapshot.docs.map((doc) => {
            return doc.data()
          })
          this.getScorePdf()
        })
    },

    async getScorePdf() {
      const storageRef = this.$fire.storage
        .ref()
        .child(`pdf/${this.refCode}.pdf`)
      try {
        await storageRef.getDownloadURL()
        this.records.unshift({
          uid: this.$t('page.recordingSearcher.report'),
          file_key: `pdf/${this.refCode}.pdf`,
        })
      } catch (e) {
        /* eslint-disable no-console */
        console.log('pdf not found')
        /* eslint-enable no-console */
      }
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
    downloadAll() {
      for (const record of this.records) {
        this.download(record)
      }
    },
  },
}
</script>
