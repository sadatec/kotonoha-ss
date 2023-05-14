<template>
  <v-card outlined>
    <!-- <v-card-title style="background: #8f76d6; color: white"> -->
    <v-card-title style="background: rgb(25, 118, 210); color: white">
      {{ $t('component.about.title') }}
    </v-card-title>
    <v-card-text class="mt-5">
      <p>{{ $t('page.about.line1', { version: version }) }}</p>
      <p>{{ $t('page.about.line2') }}</p>
      <p>{{ $t('page.about.line3') }}</p>

      <div class="text-h6 font-weight-bold">{{ $t('page.about.line4') }}</div>
      <ul class="ml-3">
        <li>{{ $t('page.about.line5') }}</li>
        <li>{{ $t('page.about.line6') }}</li>
        <li>{{ $t('page.about.line7') }}</li>
      </ul>
      <p></p>

      <div class="text-h6 font-weight-bold">
        {{ $t('page.about.line8') }}
      </div>
      <p class="ml-3">
        {{ $t('page.about.line90')
        }}<a :href="linktermofuse" target="_blank"
          >{{ $t('page.about.line91') }}<v-icon>mdi-open-in-new</v-icon></a
        >{{ $t('page.about.line92') }}
      </p>

      <div class="text-h6 font-weight-bold">{{ $t('page.about.contact') }}</div>
      <p class="ml-3">
        {{ $t('page.about.mail') }}<br />
        {{ $t('page.about.name1') }}
      </p>
    </v-card-text>
  </v-card>
</template>
<script>
export default {
  props: {
    version: {
      type: String,
      default: '0.1',
    },
    linktermofuse: {
      type: String,
      default: 'https://www.kotonohaproject.net/termsofuse',
    },
  },
}
</script>
