<template>
  <v-file-input
    prepend-icon="mdi-file"
    label="CSVファイルを選択する"
    accept="text/csv"
    @change="loadCsvFile"
    outlined
  />
</template>

<script>
const csvParse = require('csv-parse/lib/sync')
export default {
  data() {
    return {
      items: [],
    }
  },
  methods: {
    loadCsvFile(file) {
      this.items = []
      if (!file) {
        return
      }
      const reader = new FileReader()
      reader.readAsText(file)
      reader.onload = () => {
        this.items = csvParse(reader.result, { columns: true })
        this.items.map((item) => {
          return (item.isUploaded = false)
        })
        this.$emit('loaded')
      }
    },
  },
}
</script>
