<template>
  <v-dialog v-model="dialog" persistent max-width="400px">
    <v-card>
      <v-card-title>
        <span class="headline">同意確認</span>
      </v-card-title>
      <v-card-text>
        本システムで録音された音声は、サーバに自動的にアップロードされます。録音音声を本システム作成者に提供することに同意しますか。<br />
        / The audio recorded by this system will be automatically uploaded to
        our server. Do you agree to provide us with your recordings?
      </v-card-text>
      <v-card-text>
        <v-radio-group v-model="isAgree" row>
          <v-radio label="同意しない/Disagree" :value="false"></v-radio>
          <v-radio label="同意する/Agree" :value="true"></v-radio>
        </v-radio-group>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" :disabled="!isAgree" @click="markAsAgree">
          確定/Confirm
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  data() {
    return {
      dialog: false,
      uid: null,
      isAgree: false,
      user: null,
    }
  },
  methods: {
    async checkAgreed(uid) {
      this.uid = uid
      const userSnaps = await this.$fire.firestore
        .collection('users')
        .where('uid', '==', this.uid)
        .get()
      if (userSnaps.docs.length === 0) {
        alert(`${this.$t('page.index.getUserError')}`)
        return
      }
      this.user = userSnaps.docs[0].data()
      if (!this.user.isAgreed) {
        this.open()
      }
    },
    open() {
      this.dialog = true
    },
    async markAsAgree() {
      await this.$fire.firestore
        .collection('users')
        .doc(this.user.auth_uid)
        .update({ isAgreed: true })
      this.dialog = false
    },
  },
}
</script>

<style scoped>
.dialog-Button {
  font-weight: bold;
}
</style>
