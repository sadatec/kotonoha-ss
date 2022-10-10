<template>
  <v-row justify="center" align="center">
    <v-col cols="12" sm="8" md="8">
      <div
        v-for="locale in availableLocales"
        :key="locale.code"
        class="text-body-1 text-right"
      >
        <a @click="() => changeLocale(locale.code)">
          {{ locale.name }}
        </a>
        <v-btn icon @click="onLogoutCardClick">
          <v-icon>mdi-logout</v-icon>
        </v-btn>
      </div>
      <v-card
        v-for="unit in units_list"
        :key="unit.id"
        class="my-5"
        :to="`/?unit=${unit.unitName}`"
      >
        <v-card-title>
          <v-icon large left color="blue"> mdi-arrow-right </v-icon>
          <v-col cols="8">
            <div class="title font-weight-regular">
              {{ unit.unitName }}
            </div>
          </v-col>
          <v-col cols="3">
            <div class="title font-weight-regular" align="right">
              {{ unit.isDone == true ? $t('page.list.status') : '' }}
            </div>
          </v-col>
        </v-card-title>
      </v-card>
      <v-card class="my-5" @click="onLogoutCardClick">
        <v-card-title>
          <v-icon large left color="blue"> mdi-logout </v-icon>
          <span class="title font-weight-regular">
            {{ $t('page.list.logout') }}
          </span>
        </v-card-title>
      </v-card>
    </v-col>
  </v-row>
</template>

<script>
import { mapState, mapGetters } from 'vuex'
export default {
  middleware: 'redirector',
  data: () => ({
    audio_url: '',
    units_list: [],
  }),
  computed: {
    availableLocales() {
      return this.$i18n.locales.filter((i) => i.code !== this.$i18n.locale)
    },
    uid() {
      return this.authUser.displayName
    },
    ...mapState({
      authUser: (state) => state.authUser,
    }),
    ...mapGetters({
      isLoggedIn: 'isLoggedIn',
    }),
  },
  mounted() {
    this.$nuxt.$emit('setTitle', 'コンテンツ一覧')
    this.reloadData()
  },
  methods: {
    async changeLocale(locale) {
      await this.$i18n.setLocale(locale)
    },
    async reloadData() {
      const unitSnaps = await this.$fire.firestore
        .collection('units')
        .where('uid', '==', this.uid)
        .get()
      unitSnaps.docs.forEach((doc) => {
        this.units_list.push(doc.data())
      })
      console.log(this.units_list)
    },
    async onLogoutCardClick() {
      try {
        await this.$fire.auth.signOut()
        this.$router.push('/')
      } catch (e) {
        alert(e)
      }
    },
  },
}
</script>
