<template>
  <v-dialog v-model="dialog" persistent max-width="400px">
    <v-card>
      <v-card-title>
        <span class="headline">{{ title }}</span>
      </v-card-title>
      <v-card-text>
        {{ message }}
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn @click="close">キャンセル</v-btn>
        <v-btn
          :color="color"
          :disabled="isLoading"
          :loading="isLoading"
          @click="confirm"
          >{{ buttonMessage }}</v-btn
        >
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    title: String,
    message: String,
    buttonMessage: String,
    color: String,
  },
  data() {
    return {
      dialog: false,
      isLoading: false,
    }
  },
  methods: {
    open() {
      this.dialog = true
    },
    close() {
      this.isLoading = false
      this.dialog = false
    },
    confirm() {
      this.isLoading = true
      this.$emit('confirm')
    },
  },
}
</script>

<style scoped>
.dialog-Button {
  font-weight: bold;
}
</style>
