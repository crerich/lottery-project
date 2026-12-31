<template>
  <div class="tab-intro">
    <div>
      <div class="eyebrow">GUEST ROSTER</div>
      <h3>来宾名单</h3>
    </div>
    <button class="btn btn-ghost btn-small" type="button" data-action="bulk-roster" @click="openRosterModal">
      <span v-html="ICONS.upload"></span>批量编辑 / 导入
    </button>
  </div>

  <div class="stat-strip">
    <div><strong>{{ state.participants.length }}</strong><span>名单总数</span></div>
    <div><strong class="is-accent">{{ eligible.length }}</strong><span>当前可抽</span></div>
    <div><strong>{{ totalDrawn }}</strong><span>已中奖人次</span></div>
  </div>

  <div class="roster-toolbar">
    <label class="search-box">
      <span v-html="ICONS.search"></span>
      <input
        id="rosterSearch"
        v-model="query"
        type="search"
        placeholder="搜索姓名 / 部门 / 工号"
        autocomplete="off"
        aria-label="搜索名单"
      />
    </label>
  </div>

  <form class="quick-add" autocomplete="off" @submit.prevent="onQuickAdd">
    <input
      id="quickName"
      ref="quickName"
      v-model="newName"
      name="quickName"
      type="text"
      :maxlength="LIMITS.nameLength"
      placeholder="来宾姓名"
      aria-label="来宾姓名"
      required
    />
    <input
      id="quickDept"
      ref="quickDept"
      v-model="newDept"
      name="quickDept"
      type="text"
      :maxlength="LIMITS.deptLength"
      placeholder="部门（选填）"
      aria-label="部门"
    />
    <button class="btn btn-accent btn-small" type="submit">
      <span v-html="ICONS.plus"></span>添加
    </button>
  </form>

  <div class="roster-summary">
    <span id="rosterCount">{{ countText }}</span>
    <span>{{ state.settings.allowRepeat ? '允许重复中奖' : '每人仅限中奖一次' }}</span>
  </div>

  <div id="rosterList" class="roster-list">
    <div v-if="!state.participants.length" class="empty-state is-small">
      <span v-html="ICONS.users"></span>
      <strong>名单还是空的</strong>
      <p>点击「批量编辑 / 导入」一次录入，或在上方逐位添加。</p>
    </div>

    <div v-else-if="!filtered.length" class="empty-state is-small">
      <span v-html="ICONS.search"></span>
      <strong>没有找到匹配的来宾</strong>
      <p>换个关键词试试，或清空搜索查看全部名单。</p>
    </div>

    <template v-else>
      <div
        v-for="person in shown"
        :key="person.id"
        class="roster-row"
        :class="{ 'is-winner': winnerIds.has(person.id) }"
      >
        <span class="roster-avatar" aria-hidden="true">{{ Array.from(person.name)[0] || '?' }}</span>
        <div class="roster-who">
          <strong>{{ person.name }}</strong>
          <span>{{ personInfo(person) }}</span>
        </div>
        <span v-if="winnerIds.has(person.id)" class="winner-badge">已中奖</span>
        <button
          class="mini-icon mini-danger"
          type="button"
          data-action="remove-participant"
          :data-id="person.id"
          :aria-label="`移除 ${person.name}`"
          :title="winnerIds.has(person.id) ? '移除（中奖记录将保留）' : '移除'"
          @click="requestRemoveParticipant(person.id)"
          v-html="ICONS.trash"
        ></button>
      </div>
      <div v-if="hasMore" class="empty-state is-small">
        <strong>还有 {{ filtered.length - shown.length }} 位来宾</strong>
        <p>当前仅展示前 300 位，请用搜索缩小范围。</p>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import { LIMITS } from '@/lib/data'
import { ICONS } from '@/lib/icons'
import {
  addParticipantQuick,
  eligible,
  openRosterModal,
  requestRemoveParticipant,
  rosterQuery,
  state,
  totalDrawn,
  winnerIds,
} from '@/stores/lottery'

const query = computed({
  get: () => rosterQuery.value,
  set: (value) => {
    rosterQuery.value = value
  },
})

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  if (!keyword) return state.participants
  return state.participants.filter((person) =>
    [person.name, person.dept, person.no].some((value) =>
      String(value || '').toLowerCase().includes(keyword),
    ),
  )
})

const shown = computed(() => filtered.value.slice(0, 300))
const hasMore = computed(() => filtered.value.length > shown.value.length)
const countText = computed(() =>
  query.value.trim()
    ? `找到 ${filtered.value.length} 位来宾`
    : `共 ${state.participants.length} 位来宾`,
)

const newName = ref('')
const newDept = ref('')
const quickName = ref(null)

function personInfo(person) {
  return [person.no, person.dept].filter(Boolean).join(' · ') || '未填写部门'
}

async function onQuickAdd() {
  const success = addParticipantQuick(newName.value, newDept.value)
  if (success) {
    newName.value = ''
    newDept.value = ''
  }
  await nextTick()
  if (quickName.value) quickName.value.focus({ preventScroll: true })
}
</script>
