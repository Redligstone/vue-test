<script setup lang="ts">
import { ref } from 'vue'
import CustomSelect from './components/CustomSelect.vue'

const city = ref<string | null>(null)
const cities = ['Токио', 'Сеул', 'Париж']
</script>

<template>
  <h1>Vue Select</h1>
  <form>
    <label for="city">Город назначения</label>
    <CustomSelect
      id="city"
      v-model="city"
      name="city"
      :options="cities"
      placeholder="Выберите город"
      native-on-touch
    />
  </form>
</template>
