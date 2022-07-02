<template>
  <v-row justify="center" align="center">
    <v-col cols="12" sm="10" md="10">
      <div class="my-5">
        <a link @click="onClickGoBack">一覧に戻る</a>
      </div>
      <v-form>
        <v-textarea
          v-model="loginIdComma"
          outlined
          label="ログインID一覧（コンマ区切りで入力）"
        ></v-textarea>
      </v-form>
      <v-row class="mt-10" justify="center" align="center">
        <v-col cols="12" sm="12" md="12" align="center">
          <v-btn
            color="primary"
            :disabled="isRegistering"
            :loading="isRegistering"
            @click="onClickRegisterBtn"
            >登録</v-btn
          >
        </v-col>
      </v-row>
    </v-col>
  </v-row>
</template>

<script>
export default {
  layout: 'admin',
  middleware: 'redirector',
  data() {
    return {
      loginIdComma: '',
      loginIdList: [],
      isRegistering: false,
    }
  },
  mounted() {
    this.$nuxt.$emit('setTitle', 'ユーザ新規登録')
  },
  methods: {
    onClickGoBack() {
      this.$router.push('/admin/users')
    },
    async onClickRegisterBtn() {
      this.isRegistering = true
      try {
        this.loginIdList = this.loginIdComma.replace(/\r?\n/g, '').split(',') // 改行削除して配列に変換
        this.validate(this.loginIdList)
        await this.createUsers(this.loginIdList)
        this.$router.push('/admin/users')
      } catch (e) {
        alert(e)
        this.isRegistering = false
      }
    },
    validate(loginIdList) {
      const reg = /^[A-Za-z0-9]{1}[A-Za-z0-9_.-]*/
      for (const loginId of loginIdList) {
        if (!reg.test(loginId)) {
          throw new Error(`IDの形式が間違っています。\n${loginId}`)
        }
        if (loginId.split('@')[0].length < 6) {
          throw new Error(`IDは6文字以上である必要があります。\n${loginId}`)
        }
      }
    },
    async createUsers(loginIdList) {
      await this.$fire.functions.httpsCallable('createUsers')({ loginIdList })
    },
  },
}
</script>
