<template>
  <v-card outlined>
    <v-card-title style="background: #8f76d6; color: white">
      {{ $t('component.about.title') }}
    </v-card-title>
    <v-card-text class="mt-5">
      <p>
        {{ $t('page.about.line1', { version: version }) }}<br />
        {{ $t('page.about.line2') }}
      </p>

      <div class="text-h6 font-weight-bold">{{ $t('page.about.line3') }}</div>
      <p class="ml-3">
        {{ $t('page.about.line4') }}
      </p>

      <div class="text-h6 font-weight-bold">
        {{ $t('page.about.line5') }}
      </div>
      <p class="ml-3">
        {{ $t('page.about.line6') }}<br /><br />
        {{ $t('page.about.line7') }}<br /><br />
        {{ $t('page.about.line8') }}<br />
      </p>

      <div class="text-h6 font-weight-bold">
        {{ $t('page.about.line9') }}
      </div>
      <p class="ml-3">
        {{ $t('page.about.line10') }}
      </p>

      <div class="text-h6 font-weight-bold">{{ $t('page.about.contact') }}</div>
      <p class="ml-3">
        {{ $t('page.about.mail') }}<br />
        {{ $t('page.about.name1') }}<br />
        {{ $t('page.about.name2') }}<br />
        {{ $t('page.about.name3') }}
      </p>
    </v-card-text>
  </v-card>
</template>
<script>
export default {
  props: {
    version: String,
  },
}
</script>
