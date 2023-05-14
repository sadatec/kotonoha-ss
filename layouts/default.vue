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
  font-family: 'Noto Sans JP', '游ゴシック Medium', 'Yu Gothic Medium',
    '游ゴシック', 'Yu Gothic', '游ゴシック体', 'YuGothic', 'ヒラギノ丸ゴ Pro W4',
    'ヒラギノ丸ゴ Pro', 'Hiragino Maru Gothic Pro', 'ヒラギノ角ゴ Pro W3',
    'Hiragino Kaku Gothic Pro', 'HG丸ｺﾞｼｯｸM-PRO', 'HGMaruGothicMPRO', sans-serif;
  font-weight: 500;
  font-style: normal;
}
</style>
