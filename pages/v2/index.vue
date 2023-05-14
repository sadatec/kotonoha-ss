<template>
  <v-row justify="center" align="center">
    <v-col cols="12" sm="10" md="10">
      <script src="recorder.js"></script>
      <div
        v-for="locale in availableLocales"
        :key="locale.code"
        class="text-body-1 text-right"
      >
        <a @click="() => changeLocale(locale.code)">
          {{ locale.name }}
        </a>
        <a style="color: red" @click="gotoListPage">
          {{ $t('page.index.gotoTop') }}
        </a>
      </div>

      <div class="text-h4">
        KOTONOHA Shadowing Saver Version 0.1
        <span class="text-h6">{{ $t('page.index.lastUpdate') }}</span>
        <span v-if="isDemoMode" class="text-h6">
          <v-icon>mdi-upload-off</v-icon>{{ $t('page.index.demo') }}
        </span>
      </div>

      <v-card v-if="$route.query.debug" class="mb-6" outlined>
        <v-card-title style="background: #8f76d6; color: white">
          <v-icon>mdi-bug</v-icon>
          デバッグモード
        </v-card-title>
        <v-card-text>
          現在の課題情報<br />
          ファイル名:{{ currentModel ? currentModel.file_key : '' }}<br />
          タイトル: {{ currentModel ? currentModel.title : '' }}<br />
          ヒント: {{ currentModel ? currentModel.hint : '' }}<br />
          テキスト: {{ currentModel ? currentModel.text : '' }}<br />
          シャドーパターン: {{ currentShadowPattern }}<br />
          保存ファイル名: {{ filename ? filename : '' }} <br /><br />
          ユニット情報<br />
          unit:{{ unit }} <br /><br />
          shadowStage:{{ unit.shadowStage }}<br />
          modelIndex: {{ unit.modelIndex }} <br />
          unitStage: {{ unit.unitStage }} <br />
          modelIds: {{ unit.modelIds }} <br />
          shadowPattern:{{ unit.shadowPattern }}<br />
          models: {{ models.map((m) => m.id) }}<br />
          isLastModel: {{ isLastModel }}<br />
          isLastShadowStage: {{ isLastShadowStage }}<br />
          isLastUnitStage: {{ isLastUnitStage }}
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="error"
            @click="
              $fire.auth.signOut()
              $router.push('/login')
            "
          >
            {{ $t('page.list.logout') }}
          </v-btn>
        </v-card-actions>
      </v-card>

      <v-card outlined>
        <v-card-title style="background: #8f76d6; color: white">
          {{
            isBonusStage
              ? $t('page.index.titleLineReview')
              : $t('page.index.titleLine')
          }}
          <v-icon v-if="isUploading">mdi-cloud-upload</v-icon>
        </v-card-title>
        <v-card-text v-if="unit.isDone" class="mt-5">
          <!-- 完了したときは、このユニットのモデル音声を再生する機能をつける -->
          <v-select
            id="titleSelect"
            v-model="selectedModel"
            :items="titles"
            item-text="title"
            :label="selectAudio"
            hide-details
            return-object
            @change="OntitleSelect"
          ></v-select>
          <RefCode v-if="isShowingRefCode || unit.isDone" :ref-code="refCode" />
          <v-container v-if="unit.isDone && isModelSelectedBonus">
            <v-btn id="btn-playback-bonus" @click="onClickPlaybackBonusBtn">
              {{
                isPlayingBonus ? $t('page.index.stop') : $t('page.index.play')
              }}
              <v-icon color="blue">
                {{ isPlayingBonus ? 'mdi-pause' : 'mdi-play' }}
              </v-icon>
            </v-btn>
            <v-btn id="speedcontrol-popup-bonus">
              {{ $t('page.index.playbackRate') }} x{{ PlaySpeed }}
            </v-btn>
            <v-menu activator="#speedcontrol-popup-bonus">
              <v-list>
                <v-list-item>
                  <a>{{ $t('page.index.playbackRateSliderTitle') }}</a>
                </v-list-item>
                <v-list-item>
                  <v-slider
                    v-model="PlaySpeed"
                    thumb-label
                    :min="slidermin"
                    :step="sliderstep"
                    :max="slidermax"
                    class="speedslider"
                    dense
                    @end="OnSliderReleasedBonus"
                  >
                  </v-slider>
                </v-list-item>
              </v-list>
            </v-menu>
            <div class="text-h6 mt-2">
              <!-- eslint-disable-next-line vue/no-v-html -->
              {{ $t('page.index.title') }}：<span v-html="title"></span>
              <!--{{ title }} -->
            </div>
            <div v-if="hint" class="text-body-2">
              <!-- eslint-disable-next-line vue/no-v-html -->
              {{ $t('page.index.hint') }}<span v-html="hint"></span>
            </div>

            <div v-if="isBonusStage">
              <div class="mt-5 text-body-1 text-center text-justify">
                <p style="white-space: pre-wrap" v-text="allScript"></p>
              </div>
              <div class="my-5 text-center text-h5 font-weight-bold">
                {{ script }}
              </div>
            </div>
          </v-container>
          <vue-wave-surfer ref="bonus_model_wave"></vue-wave-surfer>
        </v-card-text>
        <v-card-text v-else class="mt-5">
          <v-container>
            <v-btn
              :disabled="isLoading || isPlaying || !canRecord || unit.isDone"
              :loading="isLoading"
              @click="onClickRecordBtn"
            >
              {{ recordButtonTitle }}
              <v-icon color="red">
                {{ recordIcon }}
              </v-icon>
            </v-btn>
            <v-btn
              v-if="isAbleRepeat"
              :disabled="isRecording || !isRecorded"
              @click="onClickPlayBtn"
            >
              {{ isPlaying ? $t('page.index.stop') : $t('page.index.play') }}
              <v-icon color="blue">
                {{ isPlaying ? 'mdi-pause' : 'mdi-play' }}
              </v-icon>
            </v-btn>
            <!-- <v-btn
              v-if="isAbleRepeat"
              :disabled="isRecording || isPlaying || !isRecorded"
              @click="startRecording"
            >
              録音しなおす <v-icon color="blue">mdi-reload</v-icon>
            </v-btn> -->
            <v-btn
              :disabled="isRecording || isPlaying || !isRecorded || isUploading"
              @click="onClickNextBtn"
            >
              {{ nextButtonTitle }}
            </v-btn>
            <v-btn id="speedcontrol-popup">
              {{ $t('page.index.playbackRate') }} x{{ PlaySpeed }}
            </v-btn>
            <v-menu activator="#speedcontrol-popup">
              <v-list>
                <v-list-item>
                  <a>{{ $t('page.index.playbackRateSliderTitle') }}</a>
                </v-list-item>
                <v-list-item>
                  <v-slider
                    v-model="PlaySpeed"
                    thumb-label
                    :min="slidermin"
                    :step="sliderstep"
                    :max="slidermax"
                    class="speedslider"
                    dense
                    @end="OnSliderReleased"
                  >
                  </v-slider>
                </v-list-item>
              </v-list>
            </v-menu>
            <span class="text-body-1" style="float: right">
              {{ progressText }}
            </span>
          </v-container>
          <div>{{ instructionText }}</div>
          <div class="text-h6 mt-2">
            <!-- eslint-disable-next-line vue/no-v-html -->
            {{ $t('page.index.title') }}：<span v-html="title"></span>
            <!--{{ title }} -->
          </div>
          <div v-if="hint" class="text-body-2">
            <!-- eslint-disable-next-line vue/no-v-html -->
            {{ $t('page.index.hint') }}<span v-html="hint"></span>
          </div>

          <div v-if="isScriptShadow">
            <div class="mt-5 text-body-1 text-center text-justify">
              <p style="white-space: pre-wrap" v-text="allScript"></p>
            </div>
            <div class="my-5 text-center text-h5 font-weight-bold">
              {{ script }}
            </div>
          </div>
          <div
            v-if="isAbleRepeat && isRecorded"
            class="my-5 text-center text-h5 font-weight-bold red--text"
          >
            {{ $t('page.index.recordAgain') }}
          </div>
          <div
            v-if="isVolumeZero"
            class="my-5 text-center text-h5 font-weight-bold red--text"
          >
            {{ $t('page.index.noAudio') }}
            <span v-if="isScriptShadow">
              {{ $t('page.index.readByYourself') }}</span
            >
          </div>

          <vue-wave-surfer
            :key="wave_options.waveColor"
            ref="model_wave"
            class="my-5"
            :options="wave_options"
          ></vue-wave-surfer>
          <vue-wave-surfer
            ref="shadow_wave"
            :src="blob_url"
            :options="wave_options"
          ></vue-wave-surfer>
          <RefCode v-if="isShowingRefCode || unit.isDone" :ref-code="refCode" />
        </v-card-text>
      </v-card>
      <!--
      <About
        class="my-5"
        version="0.1"
        linktermofuse="https://www.kotonohaproject.net/termsofuse"
      />
      -->
      <RecordingSearcher v-if="!isDemoMode" class="my-5" />
    </v-col>
    <AgreementDialog v-if="!isDemoMode" ref="agreementDialog" uid="uid" />
  </v-row>
</template>

<script>
import { mapState } from 'vuex'
// import About from '~/components/About'
import RecordingSearcher from '~/components/RecordingSearcher'
import AgreementDialog from '~/components/AgreementDialog'
import RefCode from '~/components/RefCode'
const SCRIPT_BIAS = 0.5
// 文末ではない箇所の改行文字をスペースに置き換える
// function deleteNL(match) {
//   return match.replace('\n', ' ')
// }
// 文末のnew lineのタグを検出し、一個の改行で置き換える。
function addSingleNL(match) {
  return match.replace(/<NL> ?/, '\n')
}
// 改行タグ<NL>を削除する
function deleteNEWLINE(match) {
  return match.replace('<NL>', '')
}
// 文末のnew paragraphのタグを検出し、二重改行で置き換える。
function addDblNL(match) {
  return match.replace(/<NP> ?/, '\n\n')
}
// 新規段落タグ<NP>を削除する
function deleteNEWPARA(match) {
  return match.replace('<NP>', '')
}
// 全角文字文字を半角にする
const toHalfWidth = function (value) {
  if (!value) return value
  value = value.replace(/[“”]/g, '"')
  return String(value).replace(/[！-～]/g, function (all) {
    return String.fromCharCode(all.charCodeAt(0) - 0xfee0)
  })
}

export default {
  components: {
    //    About,
    RecordingSearcher,
    RefCode,
    AgreementDialog,
  },
  middleware: 'redirector',
  data: () => ({
    wave_options: {
      backgroundColor: '#ead6ff',
      scrollParent: true,
      waveColor: '#152900',
      progressColor: '#152900',
      cursorWidth: 5,
      cursorColor: '#152900',
      interact: false,
    },
    unit: {},
    models: [],
    blob_url: null,
    audio_url: null,
    audio_context: null,
    recorder: null,
    isLoading: true,
    isRecording: false,
    isRecorded: false,
    isPlaying: false,
    isUploading: false,
    isShowingRefCode: false,
    canRecord: true,
    refCode: null,
    script: '',
    chunks: [],
    PlaySpeed: 1.0,
    slidermin: 0.5,
    slidermax: 2.0,
    sliderstep: 0.05,
    selectedModel: null,
    isModelSelectedBonus: false,
    isPlayingBonus: false,
    titles: [],
  }),
  computed: {
    availableLocales() {
      return this.$i18n.locales.filter((i) => i.code !== this.$i18n.locale)
    },
    uid() {
      return this.authUser.displayName
    },
    filename() {
      return (
        this.currentShadowPattern &&
        `record/${this.refCode}-${this.computedModelIndex}-${
          this.unit.shadowStage
        }_${this.currentShadowPattern.toUpperCase()}.webm`
      )
    },
    currentModel() {
      if (this.isBonusStage) {
        return this.selectedModel.model
      } else {
        return this.models[this.unit.modelIndex]
      }
    },
    currentShadowPattern() {
      return (
        this.unit.shadowPattern &&
        this.unit.shadowPattern[this.unit.unitStage - 1] &&
        this.unit.shadowPattern[this.unit.unitStage - 1].split(',')[
          this.unit.shadowStage - 1
        ]
      )
      /*
      return this.unit.isDone
        ? 'ss'
        : this.unit.shadowPattern &&
            this.unit.shadowPattern[this.unit.unitStage - 1] &&
            this.unit.shadowPattern[this.unit.unitStage - 1].split(',')[
              this.unit.shadowStage - 1
            ]
      */
    },
    ...mapState({
      authUser: (state) => state.authUser,
    }),
    modelPlayer() {
      return this.$refs.model_wave.waveSurfer
    },
    modelPlayerBonus() {
      return this.$refs.bonus_model_wave.waveSurfer
    },
    shadowPlayer() {
      return this.$refs.shadow_wave.waveSurfer
    },
    isScriptShadow() {
      return (
        this.currentShadowPattern &&
        ['ss', 'ss0', 'rss', 'rss0'].includes(this.currentShadowPattern)
      )
    },
    isAbleRepeat() {
      return (
        this.currentShadowPattern &&
        ['rs', 'rss', 'rs0', 'rss0'].includes(this.currentShadowPattern)
      )
    },
    isVolumeZero() {
      return ['s0', 'ss0', 'rs0', 'rss0'].includes(this.currentShadowPattern)
    },
    isLastShadowStage() {
      return (
        this.unit.shadowPattern &&
        this.unit.shadowPattern[this.unit.unitStage - 1] &&
        this.unit.shadowPattern[this.unit.unitStage - 1].split(',').length ===
          this.unit.shadowStage
      )
    },
    isLastModel() {
      return this.unit.modelIndex + 1 === this.models.length
    },
    isLastUnitStage() {
      return (
        this.unit.shadowPattern &&
        this.unit.shadowPattern.length === this.unit.unitStage
      )
    },
    isDemoMode() {
      return this.$route.query.demo === 'true'
    },
    isBonusStage() {
      return this.unit.isDone
    },
    recordButtonTitle() {
      if (this.isAbleRepeat && this.isRecording) {
        return this.$t('page.index.recordStop')
      } else if (this.isRecorded) {
        return this.$t('page.index.recordOneMore')
      } else {
        return this.$t('page.index.recordStart')
      }
    },
    recordIcon() {
      if (this.isAbleRepeat && this.isRecording) {
        return 'mdi-stop'
      } else if (this.isRecorded) {
        return 'mdi-refresh'
      } else {
        return 'mdi-record'
      }
    },
    nextButtonTitle() {
      if (
        this.isLastUnitStage &&
        this.isLastShadowStage &&
        this.isLastModel &&
        this.isDemoMode
      ) {
        return this.$t('page.index.finish')
      }
      if (this.isLastUnitStage && this.isLastShadowStage && this.isLastModel) {
        return this.$t('page.index.enterNumber')
      }
      if (this.isLastShadowStage) {
        return this.$t('page.index.next')
      }
      if (this.unit.shadowStage) {
        return this.$t('page.index.toNextRecording', {
          times: this.unit.shadowStage + 1,
        })
      }
      return '読込中'
    },
    allScript() {
      // すべてのテキストをつなげる
      // <NL>タグ（改行）を検出し、一改行で置き換える。
      // <NP>タグ（新規段落）を検出し、二重改行で置き換える。
      const text = this.currentModel
        ? Object.assign([], this.currentModel.alignment)
            .sort((a, b) => a.timeSec < b.timeSec)
            .map((alignment) => alignment.text.trim())
            .join(' ')
        : ''
      if (!text) return text
      const text2 = toHalfWidth(text)
      return text2.replace(/<NP> ?/g, addDblNL).replace(/<NL> ?/g, addSingleNL)

      // 文末は改行。それ以外は改行せずにつなげる。
      // const text = this.currentModel
      //   ? Object.assign([], this.currentModel.alignment)
      //       .sort((a, b) => a.timeSec < b.timeSec)
      //       .map((alignment) => alignment.text.trim())
      //       .join('\n')
      //   : ''
      // if (!text) return text
      // const text2 = toHalfWidth(text)
      // return text2.replace(/[^!?.]\n/g, deleteNL)

      // 全く改行なし
      // return(
      //   Object.assign([], this.currentModel.alignment)
      //     .sort((a, b) => a.timeSec < b.timeSec)
      //     .map((alignment) => alignment.text)
      //     .join('')
      // )
    },
    title() {
      return this.currentModel ? this.currentModel.title : ''
    },
    hint() {
      return this.currentModel ? this.currentModel.hint : ''
    },
    computedModelIndex() {
      if (
        this.unit === undefined ||
        this.unit.unitStage === undefined ||
        this.unit.modelIds === undefined
      ) {
        return
      }
      const prevModels = this.unit.modelIds.slice(0, this.unit.unitStage - 1)
      const prevModelsLength =
        prevModels.length === 0 ? 0 : prevModels.join(',').split(',').length
      return prevModelsLength + this.unit.modelIndex + 1
    },
    progressText() {
      if (
        this.unit === undefined ||
        this.unit.shadowPattern === undefined ||
        this.unit.modelIds === undefined
      ) {
        return
      }
      const shadowStage = this.unit.shadowStage
      const numAllShadowPattern = this.unit.shadowPattern[
        this.unit.unitStage - 1
      ].split(',').length
      const numAllModel = this.unit.modelIds.join(',').split(',').length
      return `${this.$t(
        'page.index.step'
      )}:${shadowStage}/${numAllShadowPattern} ${this.$t(
        'page.index.assignment'
      )}:${this.computedModelIndex}/${numAllModel} `
    },
    instructionText() {
      switch (this.currentShadowPattern) {
        case 's':
          return this.$t('page.index.instrS')
        case 'ss':
          return this.$t('page.index.instrSS')
        case 's0':
          return this.$t('page.index.instrS0')
        case 'ss0':
          return this.$t('page.index.instrSS0')
        case 'rs':
          return this.$t('page.index.instrRS')
        case 'rss':
          return this.$t('page.index.instrRSS')
        case 'rs0':
          return this.$t('page.index.instrRS0')
        case 'rss0':
          return this.$t('page.index.instrRSS0')
        default:
          return null
      }
    },
    selectAudio() {
      return this.$t('page.index.selectAudio')
    },
  },
  watch: {
    isVolumeZero(isVolumeZero) {
      if (isVolumeZero) {
        this.modelPlayer.setVolume(0)
        this.modelPlayer.setWaveColor('grey')
      } else {
        this.modelPlayer.setVolume(1)
        this.modelPlayer.setWaveColor('#152900')
      }
    },
  },
  async mounted() {
    this.checkAudio()
    this.modelPlayer.on('ready', () => {
      this.isLoading = false
    })
    this.modelPlayer.on('finish', () => {
      this.script = ''
      this.modelPlayer.seekTo(0)
      this.stopRecording()
    })
    this.modelPlayer.on('audioprocess', () => {
      if (this.modelPlayer.isPlaying()) {
        // alignmentのtimeSecがcurrentTimeより小さいものにフィルター、
        // フィルター後の配列の中で最大のtimeSecを持つalignmentのtextを表示する
        this.script = this.currentModel.alignment
          .filter(
            (alignment) =>
              alignment.timeSec <=
              this.modelPlayer.getCurrentTime() + SCRIPT_BIAS
          )
          .reduce((a, b) => (a.timeSec > b.timeSec ? a : b))
          .text.replace(/<NP>/g, deleteNEWPARA)
          .replace(/<NL>/g, deleteNEWLINE)
      }
    })
    this.shadowPlayer.on('finish', () => {
      this.shadowPlayer.seekTo(0)
      this.isPlaying = false
    })
    if (this.$route.query.unit) {
      try {
        await this.setUnit()
        await this.setModels()
        // デモモードの時は同意なし、refcodeの生成もなし
        if (!this.isDemoMode) {
          this.$refs.agreementDialog.checkAgreed(this.uid)
          await this.setRefCode()
        }
        if (!this.unit.isDone) {
          this.loadModelAudio()
        }
      } catch (e) {
        alert(e)
      }
    } else {
      // ユニットクエリがない場合はlist画面へ
      this.$router.push('/list')
    }
  },
  methods: {
    attachPlayerBonusEvents() {
      this.modelPlayerBonus.on('ready', () => {
        this.isLoading = false
        this.isPlayingBonus = false
      })
      this.modelPlayerBonus.on('finish', () => {
        this.script = ''
        this.modelPlayerBonus.seekTo(0)
        this.isPlayingBonus = false
      })
      this.modelPlayerBonus.on('audioprocess', () => {
        if (this.modelPlayerBonus.isPlaying()) {
          // alignmentのtimeSecがcurrentTimeより小さいものにフィルター、
          // フィルター後の配列の中で最大のtimeSecを持つalignmentのtextを表示する
          this.script = this.currentModel.alignment
            .filter(
              (alignment) =>
                alignment.timeSec <=
                this.modelPlayerBonus.getCurrentTime() + SCRIPT_BIAS
            )
            .reduce((a, b) => (a.timeSec > b.timeSec ? a : b))
            .text.replace(/<NP>/g, deleteNEWPARA)
            .replace(/<NL>/g, deleteNEWLINE)
        }
      })
    },
    async changeLocale(locale) {
      await this.$i18n.setLocale(locale)
    },
    /* eslint-disable no-console */
    checkAudio() {
      window.AudioContext = window.AudioContext || window.webkitAudioContext
      window.URL = window.URL || window.webkitURL
      if (!this.audio_context) {
        this.audio_context = new AudioContext()
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
        alert(`${this.$t('page.index.browserError')}`)
      }
    },
    async setUnit() {
      const unitSnaps = await this.$fire.firestore
        .collection('units')
        .where('uid', '==', this.uid)
        .where('unitName', '==', this.$route.query.unit)
        .get()
      if (unitSnaps.docs.length === 0) {
        throw new Error(this.$t('page.index.getIdError', { Id: modelId }))
      }
      this.unit = unitSnaps.docs[0].data()
    },
    async setRefCode() {
      // unitにrefCodeフィールドが存在しない時は、refCodeをfunctionsで生成してunitのフィールドにも保存する。
      if (!this.unit.refCode) {
        const res = await this.$fire.functions.httpsCallable('getRefCode')({
          uid: this.uid,
          unitName: this.unit.unitName,
          unitId: this.unit.id,
        })
        this.refCode = res.data.refCode
        await this.$fire.firestore
          .collection('units')
          .doc(this.unit.docId)
          .update({ refCode: this.refCode })
      } else {
        this.refCode = this.unit.refCode
      }
    },
    async setModels() {
      this.titles = []
      this.models = []
      let index = 0
      for (const modelId of this.unit.modelIds[this.unit.unitStage - 1].split(
        ','
      )) {
        const modelSnaps = await this.$fire.firestore
          .collection('models')
          .where('id', '==', modelId)
          .get()
        if (modelSnaps.docs.length === 0) {
          throw new Error(this.$t('page.index.getIdError', { Id: modelId }))
        }
        this.models.push(modelSnaps.docs[0].data())
      }
      for (const modelIndices of this.unit.modelIds) {
        for (const modelId of modelIndices.split(',')) {
          console.log(modelId)
          const modelSnaps = await this.$fire.firestore
            .collection('models')
            .where('id', '==', modelId)
            .get()
          if (modelSnaps.docs.length === 0) {
            throw new Error(this.$t('page.index.getIdError', { Id: modelId }))
          }
          const idxofstr = modelSnaps.docs[0].data().title.indexOf('<div')
          const trimTitle =
            idxofstr === -1
              ? modelSnaps.docs[0].data().title
              : modelSnaps.docs[0].data().title.substr(0, idxofstr).trim()
          console.log(modelSnaps.docs[0].data().title)
          console.log(trimTitle)
          console.log(index)
          this.titles.push({
            title: trimTitle,
            idx: index,
            model: modelSnaps.docs[0].data(),
          })
          index += 1
        }
      }
      console.log(this.titles)
    },
    async loadModelAudio() {
      this.isLoading = true
      const storageRef = this.$fire.storage
        .ref()
        .child(this.currentModel.file_key)
      try {
        this.audio_url = await storageRef.getDownloadURL()
        this.modelPlayer.load(this.audio_url)
      } catch (e) {
        alert(
          `${this.$t('page.index.downloadError', {
            key: this.currentModel.file_key,
          })}`
        )
      }
    },
    async loadModelAudioBonus(fileKey) {
      this.isLoading = true
      const storageRef = this.$fire.storage.ref().child(fileKey)
      try {
        this.audio_url = await storageRef.getDownloadURL()
        this.modelPlayerBonus.load(this.audio_url)
      } catch (e) {
        alert(
          `${this.$t('page.index.downloadError', {
            key: fileKey,
          })}`
        )
      }
    },
    async uploadShadowAudio(fileKey, file, modelId, text) {
      this.isUploading = true
      const storageRef = this.$fire.storage.ref().child(fileKey)
      try {
        // デモモードの時は録音しない
        if (!this.isDemoMode) {
          await storageRef.put(file)
          const docId = fileKey.split('/')[1].split('.')[0]
          await this.$fire.firestore.collection('records').doc(docId).set({
            docId,
            modelId,
            text,
            file_key: fileKey,
            uid: this.uid,
            refCode: this.refCode,
            unitName: this.unit.unitName,
            updated_at: this.$fireModule.firestore.FieldValue.serverTimestamp(),
            created_at: this.$fireModule.firestore.FieldValue.serverTimestamp(),
          })
          // 繰り返し録音可能な時は進捗アップデートしない
          if (!this.isAbleRepeat) this.updateProgress()
        }
        this.isUploading = false
      } catch (e) {
        alert(e.message)
      }
    },
    updateProgress() {
      // 一番最後の時は終了フラグをtrueにしてrefCodeを表示
      if (this.isLastUnitStage && this.isLastShadowStage && this.isLastModel) {
        this.saveUnit({ isDone: true })
        // 最後の提示音声かつ最後のシャドーステージの時はユニットステージをインクリメントして他はリセットする。
      } else if (this.isLastModel && this.isLastShadowStage) {
        this.saveUnit({
          unitStage: this.unit.unitStage + 1,
          shadowStage: 1,
          modelIndex: 0,
        })
        // 一番最後のシャドーステージの時は提示音声を切り替える
      } else if (this.isLastShadowStage) {
        this.saveUnit({
          shadowStage: 1,
          modelIndex: this.unit.modelIndex + 1,
        })
        // それ以外はシャドーステージのインクリメントだけ
      } else {
        this.saveUnit({
          shadowStage: this.unit.shadowStage + 1,
        })
      }
    },
    saveUnit(object) {
      // デモモードの時は進捗を保存しない
      if (!this.isDemoMode) {
        this.$fire.firestore
          .collection('units')
          .doc(this.unit.docId)
          .update(object)
      }
    },
    startRecording() {
      this.chunks = []
      navigator.mediaDevices
        /* .getUserMedia({ audio: true, video: false }) */
        .getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: true },
          video: false,
        })
        .then((stream) => {
          /* eslint no-undef: 0 */
          this.recorder = new MediaRecorder(stream)
          this.recorder.addEventListener('dataavailable', (e) => {
            if (e.data.size > 0) {
              this.chunks.push(e.data)
            }
          })
          this.recorder.addEventListener('stop', () => {
            this.blob = new Blob(this.chunks, { type: 'audio/webm' })
            this.uploadShadowAudio(
              this.filename,
              this.blob,
              this.currentModel.id,
              this.currentModel.text
            )
            this.blob_url = URL.createObjectURL(this.blob)
            this.shadowPlayer.load(this.blob_url)
            this.isRecorded = true
            this.isRecording = false
          })
          this.recorder.start()
          this.modelPlayer.setPlaybackRate(this.PlaySpeed)
          this.modelPlayer.play()
          this.shadowPlayer.empty()
          this.isRecording = true
          this.isRecorded = false
          // リピート可能な時は録音ボタンをdisableしない
          if (!this.isAbleRepeat) {
            this.canRecord = false
          }
        })
        .catch((e) => {
          alert(e)
        })
    },
    stopRecording() {
      this.recorder.stop()
    },
    onClickRecordBtn() {
      if (this.isRecording) {
        this.stopRecording()
        this.isRecording = false
        this.script = ''
        this.modelPlayer.stop()
      } else {
        this.startRecording()
        this.isRecording = true
      }
    },
    onClickPlaybackBonusBtn() {
      if (this.isPlayingBonus) {
        this.modelPlayerBonus.pause()
        this.isPlayingBonus = false
        this.script = ''
      } else {
        this.modelPlayerBonus.setPlaybackRate(this.PlaySpeed)
        this.modelPlayerBonus.play()
        this.isPlayingBonus = true
      }
    },
    onClickPlayBtn() {
      if (this.isPlaying) {
        this.shadowPlayer.pause()
        this.isPlaying = false
      } else {
        this.shadowPlayer.play()
        this.isPlaying = true
      }
    },
    async onClickNextBtn() {
      // 繰り返し録音可能な時は音声収録時に進捗アップデートされていないためここでアップデートする
      if (this.isAbleRepeat) this.updateProgress()

      // 一番最後の時は終了フラグをtrueにしてrefCodeを表示
      if (this.isLastUnitStage && this.isLastShadowStage && this.isLastModel) {
        // デモモードならログアウト
        if (this.isDemoMode) {
          this.$fire.auth.signOut()
          this.$router.push('/login')
          return
        }
        this.unit.isDone = true
        // 最後の提示音声かつ最後のシャドーステージの時はユニットステージをインクリメントして他はリセットする。
      } else if (this.isLastModel && this.isLastShadowStage) {
        this.unit.unitStage += 1
        this.unit.shadowStage = 1
        this.unit.modelIndex = 0
        try {
          await this.setModels()
          this.loadModelAudio()
        } catch (e) {
          alert(e)
        }
        // 一番最後のシャドーステージの時は提示音声を切り替える
      } else if (this.isLastShadowStage) {
        this.unit.shadowStage = 1
        this.unit.modelIndex += 1
        this.loadModelAudio()
        // それ以外はシャドーステージのインクリメントだけ
      } else {
        this.unit.shadowStage += 1
      }
      // 録音可能な状態にリセット
      this.isRecorded = false
      this.shadowPlayer.empty()
      this.canRecord = true
    },
    gotoListPage() {
      this.$router.push('/list')
    },
    OnSliderReleased(value) {
      this.modelPlayer.setPlaybackRate(value)
    },
    OnSliderReleasedBonus(value) {
      this.modelPlayerBonus.setPlaybackRate(value)
    },
    OntitleSelect(value) {
      this.shadowPlayer.un('finish')
      try {
        this.modelPlayerBonus.unAll()
        this.attachPlayerBonusEvents()
      } catch (e) {
        alert(e)
      }
      this.isModelSelectedBonus = true
      try {
        this.loadModelAudioBonus(this.selectedModel.model.file_key)
      } catch (e) {
        alert(e)
      }
      return this.selectedModel.title
    },
  },
}
</script>
<style scoped>
.speedslider {
  width: 400px;
}
</style>
