<template>
  <v-container>
    <v-row justify="center" align="center">
      <v-col cols="12" sm="10" md="10" align="center">
        <div
          v-for="locale in availableLocales"
          :key="locale.code"
          class="text-body-1 text-right"
        >
          <a @click="() => changeLocale(locale.code)">
            {{ locale.name }}
          </a>
        </div>
        <div class="text-h3">
          <img
            src="/favicon.ico"
            alt="画像"
            width="80px"
            style="pointer-events: none"
          />
          Shadowing saver
        </div>
        <v-card v-if="!isNeedChangePassword" class="mt-16" width="500px">
          <v-card-text>
            <v-text-field
              v-model="loginId"
              :label="$t('page.login.loginId')"
              @keydown.enter="signInUser"
            ></v-text-field>
            <v-text-field
              v-model="password"
              :label="$t('page.login.password')"
              type="password"
              @keydown.enter="signInUser"
            ></v-text-field>
          </v-card-text>
          <v-card-actions>
            <v-col align="center">
              <v-btn
                class="mb-2"
                width="100%"
                color="primary"
                :loading="isLoading"
                :disabled="isLoading"
                @click="signInUser"
              >
                {{ $t('page.login.login') }}
              </v-btn>
            </v-col>
          </v-card-actions>
        </v-card>

        <v-card v-if="isNeedChangePassword" class="mt-16" width="500px">
          <v-card-text>
            <div class="mb-5">
              {{ $t('page.login.passwordCaution') }}
            </div>
            <v-text-field
              v-model="new_password"
              :rules="[rules.counter]"
              :label="$t('page.login.newPassword')"
              type="password"
            ></v-text-field>
            <v-text-field
              v-model="new_password_confirm"
              :label="$t('page.login.checkNewPassword')"
              type="password"
              @keydown.enter="changePassword"
            ></v-text-field>
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn
              class="mb-5"
              width="100%"
              color="primary"
              :loading="isLoading"
              :disabled="isLoading"
              @click="changePassword"
            >
              {{ $t('page.login.changePassword') }}
            </v-btn>
            <v-spacer />
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
    <v-row justify="center" align="center">
      <v-col cols="8" sm="8" md="8" justify="center">
        <About
          class="my-5"
          version="0.1"
          linktermofuse="https://www.kotonohaproject.net/termsofuse"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapState, mapGetters } from 'vuex'

import About from '~/components/About'
export default {
  components: {
    About,
  },
  data: () => ({
    loginId: '',
    password: '',
    isLoading: false,
    isNeedChangePassword: false,
    new_password: '',
    new_password_confirm: '',
    forgetPassSendEmail: '',
    rules: {
      // counter: (value) =>
      //   value.length >= 6 || 'パスワードは6文字以上である必要があります。',
    },
  }),
  computed: {
    availableLocales() {
      return this.$i18n.locales.filter((i) => i.code !== this.$i18n.locale)
    },
    ...mapState({
      authUser: (state) => state.authUser,
    }),
    ...mapGetters({
      isLoggedIn: 'isLoggedIn',
    }),
    email() {
      return this.loginId + '@shadowing-saver.com'
    },
  },
  watch: {
    authUser() {
      if (this.loginId !== '' && this.email.split('@')[0] === this.password) {
        this.isNeedChangePassword = true
        this.isLoading = false
        return
      }
      if (this.$route.query.unit) {
        this.$router.push({ path: '/', query: this.$route.query })
      } else {
        this.$router.push('/list')
      }
    },
  },
  async mounted() {
    if (this.isLoggedIn) {
      await this.$fire.auth.signOut()
    }
  },
  methods: {
    async changeLocale(locale) {
      await this.$i18n.setLocale(locale)
    },
    async signInUser() {
      this.isLoading = true
      try {
        await this.$fire.auth.signInWithEmailAndPassword(
          this.email,
          this.password
        )
      } catch (e) {
        this.isLoading = false
        alert(`${this.$t('page.login.missError')}`)
      }
    },
    async changePassword() {
      if (this.new_password.length < 6) {
        alert(`${this.$t('page.login.numberError')}`)
        return
      }
      if (this.new_password !== this.new_password_confirm) {
        alert(`${this.$t('page.login.matchError')}`)
        return
      }
      this.isLoading = true
      try {
        await this.$fire.auth.currentUser.updatePassword(this.new_password)
      } catch (e) {
        this.isLoading = false
        alert(`${this.$t('page.login.requireError')}`)
      }
      if (this.$route.query.unit) {
        this.$router.push({ path: '/', query: this.$route.query })
      } else {
        this.$router.push('/list')
      }
    },
  },
}
</script>
