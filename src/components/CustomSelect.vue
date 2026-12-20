<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useId, useTemplateRef, watch } from 'vue'
import type { HTMLAttributes } from 'vue'
import { normalizeOptions, type Options, type SelectValue } from './options'

defineOptions({ inheritAttrs: false })

const CLOSED = -1

const props = withDefaults(defineProps<{
  options: Options
  // class и style остаются на обёртке, остальные атрибуты получает элемент с фокусом.
  class?: HTMLAttributes['class']
  style?: HTMLAttributes['style']
  labelKey?: string
  valueKey?: string
  placeholder?: string
  disabled?: boolean
  nativeOnTouch?: boolean
  name?: string
}>(), {
  placeholder: 'Выберите значение',
})

const model = defineModel<SelectValue | null>({ default: null })
const items = computed(() => normalizeOptions(props.options, props.labelKey, props.valueKey))
const selected = computed(() => items.value.find(item => item.value === model.value))
const disabled = computed(() => props.disabled || items.value.every(item => item.disabled))

const listId = useId()
const trigger = useTemplateRef<HTMLButtonElement>('trigger')
const list = useTemplateRef<HTMLUListElement>('list')
const activeIndex = ref(CLOSED)
const open = computed(() => activeIndex.value !== CLOSED)
const coarsePointer = ref(false)
const native = computed(() => props.nativeOnTouch && coarsePointer.value)

onMounted(() => {
  const pointer = window.matchMedia?.('(pointer: coarse)')
  if (!pointer) return

  function updatePointer() {
    coarsePointer.value = pointer.matches
  }

  updatePointer()
  pointer.addEventListener('change', updatePointer)
  onUnmounted(() => pointer.removeEventListener('change', updatePointer))
})

function close() {
  activeIndex.value = CLOSED
}

function move(start: number, step: number) {
  for (let i = start; i >= 0 && i < items.value.length; i += step) {
    if (!items.value[i].disabled) {
      activeIndex.value = i
      return
    }
  }
}

function show(fromEnd = false) {
  if (disabled.value) return

  trigger.value?.focus() // Safari не фокусирует кнопку по клику.
  if (selected.value && !selected.value.disabled) {
    activeIndex.value = items.value.indexOf(selected.value)
  } else {
    move(fromEnd ? items.value.length - 1 : 0, fromEnd ? -1 : 1)
  }
}

function choose(index: number) {
  const item = items.value[index]
  if (disabled.value || !item || item.disabled) return

  model.value = item.value
  close()
}

function onNativeChange(event: Event) {
  const { value } = event.target as HTMLSelectElement
  // В value хранится индекс, чтобы различать 1 и '1'.
  if (value !== '') choose(Number(value))
}

function onKeydown(event: KeyboardEvent) {
  if (disabled.value || event.isComposing) return

  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowUp': {
      const step = event.key === 'ArrowDown' ? 1 : -1
      if (open.value) move(activeIndex.value + step, step)
      else show(step < 0)
      break
    }
    case 'Home':
      move(0, 1)
      break
    case 'End':
      move(items.value.length - 1, -1)
      break
    case ' ':
    case 'Enter':
      if (!event.repeat) {
        if (open.value) choose(activeIndex.value)
        else show()
      }
      break
    case 'Escape':
      if (!open.value) return
      close()
      break
    default:
      return
  }

  event.preventDefault()
}

watch([items, disabled, model, native], close)
watch(activeIndex, index => {
  list.value?.children[index]?.scrollIntoView?.({ block: 'nearest' })
}, { flush: 'post' })
</script>

<template>
  <div class="select" :class="props.class" :style="props.style">
    <!-- В нативном режиме фокус и касания получает прозрачный select поверх кнопки. -->
    <button
      ref="trigger"
      v-bind="native ? {} : $attrs"
      :inert="native"
      :aria-hidden="native || undefined"
      type="button"
      class="trigger"
      role="combobox"
      :disabled="disabled"
      :aria-expanded="open"
      :aria-controls="open ? listId : undefined"
      :aria-activedescendant="open ? `${listId}-${activeIndex}` : undefined"
      @click="open ? close() : show()"
      @keydown="onKeydown"
      @blur="close"
    >
      <span v-if="selected" class="content">
        <slot name="value" :option="selected">{{ selected.label }}</slot>
      </span>
      <span v-else class="content placeholder">
        <slot name="placeholder">{{ placeholder }}</slot>
      </span>
      <svg class="chevron" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <path d="m5 8 5 5 5-5" />
      </svg>
    </button>

    <select
      v-if="native"
      v-bind="$attrs"
      class="native"
      :disabled="disabled"
      @change="onNativeChange"
    >
      <option value="" disabled :selected="!selected">{{ placeholder }}</option>
      <option
        v-for="(item, index) in items"
        :key="index"
        :value="index"
        :selected="item === selected"
        :disabled="item.disabled"
      >
        {{ item.label }}
      </option>
    </select>

    <!-- Скрытое поле передаёт форме исходное значение. -->
    <input
      v-if="name && selected"
      type="hidden"
      :name="name"
      :value="selected.value"
      :disabled="disabled"
    />

    <!-- Оставляем фокус на кнопке, иначе blur закроет список до click. -->
    <ul
      v-if="open"
      :id="listId"
      ref="list"
      class="list"
      role="listbox"
      :aria-label="placeholder"
      @mousedown.prevent
    >
      <li
        v-for="(item, index) in items"
        :id="`${listId}-${index}`"
        :key="`${typeof item.value}:${item.value}`"
        role="option"
        :aria-selected="item === selected"
        :aria-disabled="item.disabled"
        :class="{ active: index === activeIndex }"
        @mousemove="!item.disabled && (activeIndex = index)"
        @click="choose(index)"
      >
        <slot name="option" :option="item" :selected="item === selected" :active="index === activeIndex">
          {{ item.label }}
        </slot>
        <svg v-if="item === selected" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <path d="m4 10 4 4 8-9" />
        </svg>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.select {
  position: relative;
  color: #172744;
  --accent: #365de6;
}

.trigger,
.list {
  width: 100%;
  box-sizing: border-box;
  background: white;
  border: 1px solid #c6cfdf;
  border-radius: 12px;
}

.trigger,
li {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.trigger {
  min-height: 52px;
  padding: 12px 16px;
  color: inherit;
  font: inherit;
  text-align: left;
}

.trigger:hover:enabled:not(:focus) {
  border-color: #8da1c4;
}

.trigger:focus,
.select:has(.native:focus) .trigger,
.trigger[aria-expanded="true"] {
  outline: 3px solid #365de626;
  border-color: var(--accent);
}

.native {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  font-size: 16px;
}

.trigger:disabled,
li[aria-disabled="true"] {
  cursor: not-allowed;
  color: #8893a9;
  background: #f3f5f9;
}

.content {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.placeholder,
.chevron {
  color: #687793;
}

svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex: none;
}

[aria-expanded="true"] .chevron {
  transform: rotate(180deg);
}

.list {
  position: absolute;
  z-index: 1;
  top: calc(100% + 6px);
  max-height: min(260px, 45vh);
  overflow: auto;
  overscroll-behavior: contain;
  padding: 5px;
  margin: 0;
  box-shadow: 0 10px 30px #1727441a;
}

li {
  padding: 10px;
  border-radius: 8px;
  overflow-wrap: anywhere;
}

li.active {
  background: #edf2ff;
}

li[aria-selected="true"] {
  color: var(--accent);
}

li svg {
  margin-left: auto;
}
</style>
