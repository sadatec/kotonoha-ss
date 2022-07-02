<template>
  <v-app dark>
    <v-main>
      <v-container id="fontSetting">
        <nuxt />
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
export default {
  data() {
    return {
      title: '',
    }
  },
  created() {
    this.$nuxt.$on('setTitle', this.setTitle)
  },
  methods: {
    setTitle(title) {
      this.title = title || ''
    },
    onClickBackBtn() {
      this.$router.go(-1)
    },
  },
}
</script>

<style>
#fontSetting {
  font-family: 'ヒラギノ丸ゴ Pro W4', 'ヒラギノ丸ゴ Pro',
    'Hiragino Maru Gothic Pro', 'ヒラギノ角ゴ Pro W3',
    'Hiragino Kaku Gothic Pro', 'HG丸ｺﾞｼｯｸM-PRO', 'HGMaruGothicMPRO';
}
</style>
