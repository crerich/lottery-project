<template>
  <section class="settings-section">
    <div class="eyebrow">EVENT IDENTITY</div>
    <h3>现场信息</h3>
    <label class="field">
      <span>活动名称</span>
      <input
        type="text"
        data-setting="title"
        :value="state.event.title"
        :maxlength="LIMITS.eventTitleLength"
        autocomplete="off"
        @change="onEventField('title', $event)"
      />
    </label>
    <label class="field">
      <span>年度标识</span>
      <input
        type="text"
        data-setting="edition"
        :value="state.event.edition"
        :maxlength="LIMITS.eventEditionLength"
        autocomplete="off"
        @change="onEventField('edition', $event)"
      />
    </label>
  </section>

  <section class="settings-section">
    <div class="eyebrow">DRAW RULES</div>
    <h3>抽奖规则</h3>
    <label class="switch-row">
      <div>
        <strong>允许重复中奖</strong>
        <small>开启后，已中奖的来宾可再次进入候选池</small>
      </div>
      <input
        type="checkbox"
        data-setting="allowRepeat"
        :checked="state.settings.allowRepeat"
        @change="onAllowRepeat($event.target.checked)"
      />
      <span class="switch-ui" aria-hidden="true"></span>
    </label>
    <p class="field-help">修改规则不会改变已经产生的中奖记录。</p>
  </section>

  <section class="settings-section">
    <div class="eyebrow">SOUND DESIGN</div>
    <h3>声音</h3>
    <label class="switch-row">
      <div>
        <strong>抽奖音效</strong>
        <small>开始、滚动与揭晓时的合成音效</small>
      </div>
      <input
        type="checkbox"
        data-setting="sound"
        :checked="state.settings.sound"
        @change="onSoundChange($event.target.checked)"
      />
      <span class="switch-ui" aria-hidden="true"></span>
    </label>
    <label class="switch-row">
      <div>
        <strong>氛围配乐</strong>
        <small>低音量的空灵合成背景乐</small>
      </div>
      <input
        type="checkbox"
        data-setting="ambient"
        :checked="state.settings.ambient"
        @change="onAmbientChange($event.target.checked)"
      />
      <span class="switch-ui" aria-hidden="true"></span>
    </label>
    <label class="range-field">
      <div class="range-head">
        <span>音量</span>
        <output id="volumeOutput">{{ state.settings.volume }}%</output>
      </div>
      <input
        id="volumeRange"
        type="range"
        min="0"
        max="100"
        step="1"
        :value="state.settings.volume"
        data-volume="1"
        aria-label="音量"
        @input="onVolumeInput"
      />
    </label>
  </section>

  <section class="settings-section">
    <div class="eyebrow">DATA & RESET</div>
    <h3>数据与重置</h3>
    <div class="danger-grid">
      <button class="btn" type="button" data-action="export-csv" :disabled="!state.history.length" @click="exportCsv">
        <span v-html="ICONS.download"></span>中奖名单 CSV
      </button>
      <button class="btn" type="button" data-action="export-backup" @click="exportBackup">
        <span v-html="ICONS.download"></span>活动备份 JSON
      </button>
      <button class="btn" type="button" data-action="import-backup" @click="pickImportFile">
        <span v-html="ICONS.upload"></span>导入活动备份
      </button>
      <button class="btn" type="button" data-action="clear-history" :disabled="!state.history.length" @click="requestClearHistory">
        <span v-html="ICONS.undo"></span>清空中奖记录
      </button>
      <button class="btn btn-danger-ghost btn-wide" type="button" data-action="reset-demo" @click="requestResetDemo">
        恢复演示数据
      </button>
    </div>
    <p class="field-help">数据仅保存在本机浏览器。活动前建议导出备份，活动后及时导出中奖名单。</p>
    <input
      id="importFileInput"
      ref="importInput"
      type="file"
      accept=".json,application/json"
      hidden
      @change="onImportPick"
    />
  </section>

  <section class="settings-section">
    <div class="eyebrow">SHORTCUTS</div>
    <h3>快捷键</h3>
    <div class="shortcut-grid">
      <div><kbd>SPACE</kbd><span>开始 / 揭晓 / 下一奖项</span></div>
      <div><kbd>H</kbd><span>切换主持模式</span></div>
      <div><kbd>F</kbd><span>舞台全屏</span></div>
      <div><kbd>M</kbd><span>开关抽奖音效</span></div>
      <div><kbd>ESC</kbd><span>关闭控制台 / 对话框</span></div>
    </div>
  </section>

  <p class="field-help" style="text-align: center; margin-top: 18px">
    NOVA DRAW ENGINE · v2.0 Vue · 单机离线运行
  </p>
</template>

<script setup>
import { ref } from 'vue'
import { LIMITS } from '@/lib/data'
import { ICONS } from '@/lib/icons'
import {
  exportBackup,
  exportCsv,
  importBackupFile,
  requestClearHistory,
  requestResetDemo,
  setAllowRepeat,
  setAmbient,
  setSoundEnabled,
  setVolume,
  state,
  updateEventField,
} from '@/stores/lottery'

const importInput = ref(null)

function onEventField(key, event) {
  const normalized = updateEventField(key, event.target.value)
  if (normalized) event.target.value = normalized
}

function onAllowRepeat(checked) {
  setAllowRepeat(checked)
}

function onSoundChange(checked) {
  setSoundEnabled(checked)
}

function onAmbientChange(checked) {
  setAmbient(checked)
}

function onVolumeInput(event) {
  setVolume(Number(event.target.value))
  event.target.value = String(state.settings.volume)
}

function pickImportFile() {
  if (importInput.value) importInput.value.click()
}

async function onImportPick(event) {
  const file = event.target.files && event.target.files[0]
  event.target.value = ''
  await importBackupFile(file)
}
</script>
