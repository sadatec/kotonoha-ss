<template>
  <v-col align="center">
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
          <v-btn class="my-4" @click="onClickCopyBtn">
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
    isShowCode: false,
    studentId: null,
  }),
  methods: {
    onClickCopyBtn() {
      const textarea = document.createElement('textarea')
      textarea.textContent = this.refCode
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    },
  },
}
</script>
