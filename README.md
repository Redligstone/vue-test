# Vue Select

Выпадающий список с выбором одного значения на Vue 3, Composition API и TypeScript.

## Запуск

```sh
npm ci
npm run dev
```

Для сборки используйте `npm run build`.

В [демо](src/App.vue) выберите Париж и переключите формат данных. Город останется тем же, а значение в `v-model` изменится.

| Формат | Пример `options` | `v-model` |
| --- | --- | --- |
| Строки | `['Париж']` | `'Париж'` |
| Объекты | `[{ label: 'Париж', value: 2 }]` | `2` |
| Словарь | `{ PAR: 'Париж' }` | `'PAR'` |

## Пример

```vue
<script setup lang="ts">
import { ref } from 'vue'
import CustomSelect from './components/CustomSelect.vue'
import type { SelectValue } from './components/options'

const city = ref<SelectValue | null>(null)
const cities = [{ label: 'Токио', value: 1 }, { label: 'Париж', value: 2 }]
</script>

<template>
  <label for="city">Город</label>
  <CustomSelect id="city" v-model="city" :options="cities" placeholder="Выберите город" />
</template>
```

Если у объектов поля называются `name` и `id`, добавьте `label-key="name"` и `value-key="id"`. Для сброса выбора задайте `city.value = null`.

## Как это работает

[options.ts](src/components/options.ts) приводит данные к общему формату. Пункты без подписи или значения пропускаются. В режиме разработки об этом появится предупреждение в консоли.

[CustomSelect.vue](src/components/CustomSelect.vue) рисует кнопку и список. Стрелки перемещают подсветку, Enter подтверждает выбор, Esc закрывает список без изменений.

Через слоты `placeholder`, `option` и `value` можно изменить подсказку, пункты списка и выбранное значение. Так в демо добавлены флаги и коды городов.

С параметром `native-on-touch` на сенсорном экране открывается системное меню. Внешний вид поля сохраняется.

![Выбор города в демо](docs/select.png)
