<template>
  <div class="tab-intro">
    <div>
      <div class="eyebrow">AWARD QUEUE / 出场顺序</div>
      <h3>奖项与席位</h3>
    </div>
    <span class="section-hint">{{ state.prizes.length }} 个奖项<br />共 {{ totalSlots }} 席</span>
  </div>

  <div v-if="state.prizes.length" class="prize-list">
    <article
      v-for="(prize, index) in state.prizes"
      :key="prize.id"
      class="prize-item"
      :class="{ 'is-active': activePrize && activePrize.id === prize.id }"
      :data-prize-id="prize.id"
      :style="{
        '--item-color': colorOf(prize.color).hex,
        '--item-rgb': colorOf(prize.color).rgb,
      }"
    >
      <div class="prize-item-head">
        <span class="prize-index">{{ pad2(index + 1) }}</span>
        <div class="prize-item-info">
          <div class="prize-name-row">
            <span class="prize-dot"></span>
            <strong class="prize-name-text">{{ prize.name }}</strong>
            <span v-if="activePrize && activePrize.id === prize.id" class="mini-tag">当前</span>
          </div>
          <span class="prize-meta">已抽 {{ prizeDrawn(prize.id) }} / {{ prize.total }} · 每轮 {{ prize.batch }} 人</span>
        </div>
        <div class="prize-item-tools">
          <button
            class="mini-icon"
            type="button"
            data-action="move-prize"
            :data-id="prize.id"
            data-dir="up"
            :aria-label="`上移 ${prize.name}`"
            title="上移"
            :disabled="index === 0"
            @click="movePrize(prize.id, 'up')"
            v-html="ICONS.chevUp"
          ></button>
          <button
            class="mini-icon"
            type="button"
            data-action="move-prize"
            :data-id="prize.id"
            data-dir="down"
            :aria-label="`下移 ${prize.name}`"
            title="下移"
            :disabled="index === state.prizes.length - 1"
            @click="movePrize(prize.id, 'down')"
            v-html="ICONS.chevDown"
          ></button>
          <button
            class="mini-icon mini-danger"
            type="button"
            data-action="delete-prize"
            :data-id="prize.id"
            :aria-label="`删除 ${prize.name}`"
            title="删除"
            @click="requestDeletePrize(prize.id)"
            v-html="ICONS.trash"
          ></button>
        </div>
      </div>
      <div class="prize-progress" aria-hidden="true">
        <i :style="{ width: `${progress(prize)}%` }"></i>
      </div>
      <div class="prize-item-foot">
        <span class="prize-state">{{ stateText(prize) }}</span>
        <button
          v-if="canSelect(prize)"
          class="text-link"
          type="button"
          data-action="select-prize"
          :data-id="prize.id"
          @click="selectPrize(prize.id, { closeDrawer: true, fromDrawer: true })"
        >
          设为当前 <span v-html="ICONS.arrowRight"></span>
        </button>
      </div>
    </article>
  </div>

  <button
    class="btn btn-ghost btn-block add-prize-btn"
    type="button"
    data-action="add-prize"
    :disabled="state.prizes.length >= LIMITS.prizes"
    @click="addPrize"
  >
    <span v-html="ICONS.plus"></span>新增奖项
  </button>

  <section v-if="activePrize" class="editor-card">
    <div class="section-heading">
      <div>
        <div class="eyebrow">ACTIVE PRIZE</div>
        <h3>编辑当前奖项</h3>
      </div>
      <span class="section-hint">修改即时生效</span>
    </div>
    <label class="field">
      <span>奖项名称</span>
      <input
        type="text"
        data-prize-field="name"
        :value="activePrize.name"
        :maxlength="LIMITS.prizeNameLength"
        autocomplete="off"
        @change="onField('name', $event)"
      />
    </label>
    <div class="field-grid">
      <label class="field">
        <span>奖项名额</span>
        <input
          type="number"
          data-prize-field="total"
          :value="activePrize.total"
          :min="Math.max(1, prizeDrawn(activePrize.id))"
          :max="LIMITS.maxPrizeTotal"
          inputmode="numeric"
          @change="onField('total', $event)"
        />
      </label>
      <label class="field">
        <span>每轮抽取 <em>1–20 人</em></span>
        <input
          type="number"
          data-prize-field="batch"
          :value="activePrize.batch"
          min="1"
          :max="Math.min(LIMITS.maxBatch, activePrize.total)"
          inputmode="numeric"
          @change="onField('batch', $event)"
        />
      </label>
    </div>
    <div class="field color-field">
      <span>奖项主题色</span>
      <div class="color-options" role="group" aria-label="奖项主题色">
        <button
          v-for="key in PRIZE_COLOR_KEYS"
          :key="key"
          class="color-chip"
          :class="{ 'is-selected': activePrize.color === key }"
          type="button"
          data-action="select-prize-color"
          :style="{ '--chip': PRIZE_COLORS[key].hex }"
          :aria-label="PRIZE_COLORS[key].label"
          :aria-pressed="activePrize.color === key ? 'true' : 'false'"
          :title="PRIZE_COLORS[key].label"
          @click="selectPrizeColor(key)"
        >
          <span></span>
        </button>
      </div>
    </div>
    <p class="field-help">名额不可低于已抽人数。每轮人数只影响单次上台人数，不会改变奖项总名额。</p>
  </section>

  <div v-else class="empty-state is-small">
    <strong>还没有奖项</strong>
    <p>新增一个奖项，再设置名额和每轮抽取人数。</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import {
  LIMITS,
  PRIZE_COLORS,
  PRIZE_COLOR_KEYS,
  colorOf,
} from '@/lib/data'
import { ICONS } from '@/lib/icons'
import { pad2 } from '@/lib/utils'
import {
  activePrize,
  addPrize,
  allDone,
  movePrize,
  prizeDrawn,
  requestDeletePrize,
  selectPrize,
  selectPrizeColor,
  state,
  totalSlots,
  updateActivePrizeField,
} from '@/stores/lottery'

const activePrizeId = computed(() => (activePrize.value ? activePrize.value.id : ''))
const allIsDone = computed(() => allDone.value)

function progress(prize) {
  return prize.total > 0 ? Math.min(100, Math.round((prizeDrawn(prize.id) / prize.total) * 100)) : 0
}

function stateText(prize) {
  const remaining = Math.max(0, prize.total - prizeDrawn(prize.id))
  if (activePrizeId.value === prize.id) {
    return remaining > 0 ? `当前奖项 · 余 ${remaining} 席` : '当前奖项 · 已抽完'
  }
  return remaining > 0 ? `余 ${remaining} 席` : '已抽完'
}

function canSelect(prize) {
  return activePrizeId.value !== prize.id && prizeDrawn(prize.id) < prize.total && !allIsDone.value
}

function onField(field, event) {
  const normalized = updateActivePrizeField(field, event.target.value)
  if (normalized !== '') event.target.value = normalized
}
</script>
