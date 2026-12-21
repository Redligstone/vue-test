<script setup lang="ts">
import { computed, ref } from 'vue'
import CustomSelect from './components/CustomSelect.vue'
import type { SelectValue } from './components/options'
import '@fontsource-variable/manrope'
import './style.css'

const cities = [
  { id: 1, name: 'Токио', code: 'TYO', flag: '🇯🇵' },
  { id: 2, name: 'Париж', code: 'PAR', flag: '🇫🇷' },
  { id: 3, name: 'Рим', code: 'ROM', flag: '🇮🇹' },
  { id: 4, name: 'Стамбул', code: 'IST', flag: '🇹🇷' },
  { id: 5, name: 'Сеул', code: 'SEL', flag: '🇰🇷' },
  { id: 6, name: 'Лиссабон', code: 'LIS', flag: '🇵🇹' },
  { id: 7, name: 'Амстердам', code: 'AMS', flag: '🇳🇱' },
  { id: 8, name: 'Сингапур', code: 'SIN', flag: '🇸🇬' },
]

const formats = { name: 'Строки', id: 'Объекты', code: 'Словарь' }
type Format = keyof typeof formats

const format = ref<Format>('id')
const city = ref<SelectValue | null>(null)
const citySlots = ['option', 'value'] as const
const customOptions = ref(true)
const customPlaceholder = ref(true)
const nativeOnTouch = ref(true)
const disabled = ref(false)

const options = computed(() => {
  switch (format.value) {
    case 'name': return cities.map(city => city.name)
    case 'id': return cities
    case 'code': return Object.fromEntries(cities.map(city => [city.code, city]))
  }
})

function findCity(value: SelectValue | null) {
  return cities.find(item => item[format.value] === value)
}

function changeFormat(next: Format) {
  const current = findCity(city.value)
  format.value = next
  city.value = current?.[next] ?? null
}

function reset() {
  city.value = null
  format.value = 'id'
  customOptions.value = true
  customPlaceholder.value = true
  nativeOnTouch.value = true
  disabled.value = false
}
</script>

<template>
  <main>
    <header>
      <h1><img src="/logo.svg" alt="" width="40" height="40" />Vue Select</h1>
      <a href="https://github.com/Redligstone/vue-test" target="_blank" rel="noopener">
        <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.39l-.01-1.49c-2.23.49-2.7-1.07-2.7-1.07-.36-.93-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.23 1.88.88 2.34.67.07-.52.28-.88.51-1.08-1.78-.2-3.65-.89-3.65-3.96 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.62 7.62 0 0 1 8 3.72c.68 0 1.36.09 2 .27 1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.08-1.87 3.75-3.66 3.95.29.25.54.74.54 1.5l-.01 2.31c0 .22.15.46.55.39A8 8 0 0 0 8 0Z" />
        </svg>
        GitHub
        <svg class="line" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 18 18 6M7 6h11v11" />
        </svg>
      </a>
    </header>

    <form class="demo">
      <div class="preview">
        <label for="city">Город назначения</label>
        <CustomSelect
          id="city"
          v-model="city"
          name="city"
          :options="options"
          label-key="name"
          value-key="id"
          placeholder="Выберите город"
          :disabled="disabled"
          :native-on-touch="nativeOnTouch"
        >
          <template v-if="customPlaceholder" #placeholder>
            <span class="city">
              <svg class="line" width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.8" />
              </svg>
              Выберите город
            </span>
          </template>
          <template v-for="slot in customOptions ? citySlots : []" #[slot]="{ option }">
            <span class="city">
              <span aria-hidden="true">{{ findCity(option.value)?.flag }}</span>
              {{ option.label }}
              <small>{{ findCity(option.value)?.code }}</small>
            </span>
          </template>
        </CustomSelect>
      </div>

      <section class="settings">
        <h2>
          <svg class="line" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 7h3m5 0h10M3 17h10m5 0h3" />
            <circle cx="8.5" cy="7" r="2.5" />
            <circle cx="15.5" cy="17" r="2.5" />
          </svg>
          Настройки
        </h2>
        <fieldset>
          <legend>Формат данных</legend>
          <div class="segments">
            <label v-for="(title, key) in formats" :key="key">
              <input
                type="radio"
                name="format"
                :value="key"
                :checked="key === format"
                @change="changeFormat(key)"
              />
              {{ title }}
            </label>
          </div>
        </fieldset>
        <label class="setting">
          Флаги и коды городов
          <input v-model="customOptions" type="checkbox" role="switch" />
        </label>
        <label class="setting">
          Иконка в плейсхолдере
          <input v-model="customPlaceholder" type="checkbox" role="switch" />
        </label>
        <label class="setting">
          Системный выбор на телефоне
          <input v-model="nativeOnTouch" type="checkbox" role="switch" />
        </label>
        <label class="setting">
          Заблокировать поле
          <input v-model="disabled" type="checkbox" role="switch" />
        </label>
      </section>

      <div class="result">
        <code>v-model <span>=</span> <output>{{ JSON.stringify(city) }}</output></code>
        <button type="button" @click="reset">
          <svg class="line" width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 5v6h6M3.5 10A8.5 8.5 0 1 1 5 17" />
          </svg>
          Сбросить
        </button>
      </div>
    </form>

    <footer>
      <span><kbd>↑</kbd><kbd>↓</kbd> Навигация</span>
      <span><kbd>Enter</kbd> Выбор</span>
      <span><kbd>Esc</kbd> Закрыть</span>
    </footer>
  </main>
</template>
