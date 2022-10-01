<template>
  <v-col v-show="false" align="center">
    <v-card class="py-7" outlined color="grey lighten-3">
      <div v-if="!isShowCode" class="mt-6">
        <v-row justify="center">
          <v-col cols="5" align="center">
            <v-row align="baseline">
              <v-text-field
                v-model="studentId"
                class="mr-5"
                :label="$t('page.index.enterNumber')"
                solo
                color="white"
                @keydown.enter="isShowCode = true"
              ></v-text-field>
              <v-btn :disabled="!studentId" @click="isShowCode = true">
                {{ $t('page.refCode.enter') }}
              </v-btn>
            </v-row>
          </v-col>
        </v-row>
      </div>

      <div v-else>
        {{ $t('page.refCode.instruction') }}
        <v-card class="mx-16 mt-4" outlined color="#ead6ff">
          <div class="mt-2 text-h4">{{ refCode }}</div>
          <v-btn id="GetRefCode" class="my-4" @click="onClickCopyBtn">
            {{ $t('page.refCode.copy') }}
            <v-icon>mdi-clipboard-multiple-outline</v-icon>
          </v-btn>
        </v-card>
      </div>
    </v-card>
  </v-col>
</template>
<script>
export default {
  props: {
    refCode: {
      type: String,
      default: () => '',
    },
  },
  data: () => ({
    isShowCode: true,
    studentId: '1',
  }),
  methods: {
    onClickCopyBtn() {
      const existTextArea = document.getElementById('RefCode')
      if (existTextArea != null) {
        document.body.removeChild(existTextArea)
        existTextArea.remove()
      }
      const refCodetextarea = document.createElement('textarea')
      refCodetextarea.textContent = this.refCode
      refCodetextarea.id = 'RefCode'
      refCodetextarea.style.display = 'none'
      document.body.appendChild(refCodetextarea)
      refCodetextarea.select()
      document.execCommand('copy')
      // document.body.removeChild(refCodetextarea)
    },
  },
}
</script>
