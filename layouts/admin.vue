<template>
  <v-app dark>
    <v-navigation-drawer
      :mini-variant="miniVariant"
      :clipped="false"
      fixed
      app
      dark
      color="#8f76d6"
    >
      <v-list>
        <v-list-item
          v-for="(item, i) in items"
          :key="i"
          :to="item.to"
          router
          exact
        >
          <v-list-item-action>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-action>

          <v-list-item-content>
            <v-list-item-title v-text="item.title" />
          </v-list-item-content>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-app-bar :clipped-left="false" fixed dense app>
      <v-btn icon @click.stop="miniVariant = !miniVariant">
        <v-icon>mdi-{{ `chevron-${miniVariant ? 'right' : 'left'}` }}</v-icon>
      </v-btn>
      <v-toolbar-title v-text="title" />
      <v-spacer />
      <v-btn icon @click="logout">
        <v-icon>mdi-logout</v-icon>
      </v-btn>
    </v-app-bar>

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
      items: [
        {
          icon: 'mdi-account-supervisor',
          title: 'ユーザ管理',
          to: '/admin/users',
        },
        {
          icon: 'mdi-music-box-multiple',
          title: 'ユニット管理',
          to: '/admin/units',
        },
        {
          icon: 'mdi-music-note',
          title: '提示音声管理',
          to: '/admin/models',
        },
        {
          icon: 'mdi-account-voice',
          title: '録音音声管理',
          to: '/admin/records',
        },
      ],
      miniVariant: false,
      title: null,
    }
  },
  created() {
    this.$nuxt.$on('setTitle', this.setTitle)
  },
  methods: {
    setTitle(title) {
      this.title = title || ''
    },
    async logout() {
      try {
        await this.$fire.auth.signOut()
        this.$router.push('/login')
      } catch (e) {
        alert(e)
      }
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
}
</style>
