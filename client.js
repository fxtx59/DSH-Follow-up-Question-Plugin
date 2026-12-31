window.__ModuleLoader__.load({
  id: '@local/dsh-anchored-followups',
  factory(require) {
    const React = require('react')
    const {
      Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore,
    } = React
    const h = React.createElement

    const NS = 'anchoredFollowup'
    const TAB_ID = '@local/dsh-anchored-followups/branch'
    const RESOURCE_PREFIX = 'dsh-resource://anchoredbranch/session/'
    const EMPTY_ANCHORS = Object.freeze([])

    const EN = {
      action: 'Ask about this',
      indexLabel: 'Follow-ups',
      directoryTitle: 'Follow-up threads',
      directoryHint: 'Hover a row to expand it, or click it to open its branch in the right sidebar.',
      directoryCountUnit: 'follow-ups',
      directoryEmptyTitle: 'No follow-up threads yet',
      directoryEmptyHint: 'Select text in an assistant answer under Chat and choose “Ask about this”.',
      directoryLoading: 'Loading follow-ups…',
      directoryOpen: 'Open branch',
      rootConversation: 'Main chat',
      breadcrumbLabel: 'Follow-up branch path',
      branchLoading: 'Opening follow-up branch…',
      closeCurrentBranch: 'Back to main chat',
      quoteLabel: 'About this passage',
      placeholder: 'Write your follow-up…',
      send: 'Send follow-up',
      sending: 'Creating branch…',
      cancel: 'Cancel',
      hint: 'Enter to send · Shift+Enter for a new line',
      errorEmpty: 'Enter a follow-up first.',
      errorTitle: 'Enter your follow-up',
      branchTitlePrefix: 'Follow-up',
      openBranch: 'Open follow-up branch',
      failed: 'Could not create the follow-up branch.',
      dbFailed: 'Follow-up storage is unavailable.',
      retry: 'Retry',
      locateFailed: 'Could not locate the branch point for this passage.',
      promptIntro: 'About this passage from your earlier answer:',
      promptAsk: 'My follow-up: ',
      stillLoading: 'Follow-ups are still loading. Try again in a moment.',
      turnOpen: 'Wait for this turn to finish before asking a follow-up.',
    }
    const ZH = {
      action: '追问此段',
      indexLabel: '追问',
      directoryTitle: '追问记录',
      directoryHint: '悬停可展开完整内容，点击任意条目在右侧栏打开对应分支。',
      directoryCountUnit: '条追问',
      directoryEmptyTitle: '还没有追问记录',
      directoryEmptyHint: '在“对话”中选中助手回答的正文，点击“追问此段”即可创建。',
      directoryLoading: '正在加载追问记录…',
      directoryOpen: '打开分支',
      rootConversation: '主对话',
      breadcrumbLabel: '追问分支路径',
      branchLoading: '正在打开追问分支…',
      closeCurrentBranch: '回到主对话',
      quoteLabel: '针对这段回答',
      placeholder: '输入你的追问…',
      send: '发送追问',
      sending: '正在创建分支…',
      cancel: '取消',
      hint: 'Enter 发送 · Shift+Enter 换行',
      errorEmpty: '请先输入追问内容。',
      errorTitle: '请输入你的追问',
      branchTitlePrefix: '追问',
      openBranch: '打开追问分支',
      failed: '创建追问失败。',
      dbFailed: '追问存储暂不可用。',
      retry: '重试',
      locateFailed: '无法定位这段文字对应的分叉位置。',
      promptIntro: '关于你之前回答中的这段内容：',
      promptAsk: '我的追问：',
      stillLoading: '追问记录仍在加载，请稍后再试。',
      turnOpen: '请等这一轮回答完成后再追问。',
    }
    const DICTS = { zh: ZH, en: EN, ja: EN, es: EN, fr: EN, de: EN, ru: EN, pt: EN }

    const CSS_TEXT = `
      .af-index {
        display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
        padding: 0 2px 8px; color: var(--dsw-alias-label-secondary);
        font-size: 12px; line-height: 1.4;
      }
      .af-index-label { color: var(--dsw-alias-label-secondary); font-weight: 600; }
      .af-chip {
        display: inline-flex; align-items: center; gap: 6px; max-width: 260px;
        height: 26px; padding: 0 10px 0 4px; border-radius: 999px;
        border: 1px solid var(--dsw-alias-border-l1);
        background: transparent; color: var(--dsw-alias-label-primary);
        font: inherit; cursor: pointer;
      }
      .af-chip:hover { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
      .af-chip:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
      .af-chip-num {
        display: inline-grid; place-items: center; flex: none;
        min-width: 18px; height: 18px; padding: 0 2px; border-radius: 999px;
        background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base);
        font-size: 11px; font-weight: 700; line-height: 1;
      }
      .af-chip-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .af-index-error { color: var(--dsw-alias-state-error-primary); }
      .af-marker {
        position: fixed; z-index: 2147483000; box-sizing: border-box;
        display: inline-flex; align-items: center; justify-content: center;
        min-width: 19px; height: 19px; padding: 0 4px; border-radius: 999px;
        border: 2px solid var(--dsw-alias-bg-base);
        background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base);
        box-shadow: 0 2px 8px color-mix(in srgb, var(--dsw-alias-label-primary) 20%, transparent);
        font-family: system-ui, sans-serif; font-size: 11px; font-weight: 700;
        line-height: 1; cursor: pointer; user-select: none;
      }
      .af-marker:hover, .af-marker.is-active { transform: translateY(-1px) scale(1.08); }
      .af-marker:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
      .af-select-action {
        padding: 5px 10px; border: 0; border-radius: 0; background: transparent;
        color: var(--dsw-alias-label-primary);
        font: var(--dsw-font-xs-13, 13px/20px var(--dsw-font-family, sans-serif));
        white-space: nowrap; cursor: pointer;
      }
      @media (hover: hover) {
        .af-select-action:hover {
          background: var(--dsw-alias-button-floating-hover, var(--dsw-alias-bg-layer-2));
        }
      }
      .af-select-action:focus-visible {
        outline: none;
        background: var(--dsw-alias-button-floating-hover, var(--dsw-alias-bg-layer-2));
      }
      .af-draft {
        --af-blue: var(--dsw-alias-button-info-fill, var(--dsw-alias-trajectory-accent));
        --af-blue-hover: var(--dsw-alias-button-info-hover, var(--af-blue));
        position: fixed; z-index: 2147483100; box-sizing: border-box;
        display: flex; flex-direction: column; gap: 11px; overflow: hidden;
        padding: 16px; border-radius: var(--dsw-radius-lg, 16px);
        border: 1px solid color-mix(in srgb, var(--af-blue) 34%, var(--dsw-alias-border-l2));
        background:
          radial-gradient(120% 80% at 0% 0%, color-mix(in srgb, var(--af-blue) 14%, transparent) 0%, transparent 55%),
          linear-gradient(165deg, color-mix(in srgb, var(--af-blue) 7%, var(--dsw-alias-bg-layer-1)) 0%, var(--dsw-alias-bg-base) 100%);
        color: var(--dsw-alias-label-primary);
        box-shadow: var(--dsw-elevation-prominent, var(--dsw-elevation-panel, 0 16px 40px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent)));
        font: var(--dsw-font-xs-13, 13px/20px var(--dsw-font-family, sans-serif));
      }
      .af-draft::before {
        content: ''; position: absolute; inset: 0 0 auto 0; height: 1px; pointer-events: none;
        background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--af-blue) 75%, transparent) 24%, color-mix(in srgb, var(--af-blue) 75%, transparent) 76%, transparent);
      }
      .af-draft-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .af-draft-heading { display: flex; align-items: center; gap: 9px; min-width: 0; }
      .af-draft-icon {
        display: inline-grid; place-items: center; flex: none; width: 28px; height: 28px;
        border-radius: 9px; color: var(--af-blue);
        background: color-mix(in srgb, var(--af-blue) 16%, transparent);
        border: 1px solid color-mix(in srgb, var(--af-blue) 30%, transparent);
      }
      .af-draft-title {
        font: var(--dsw-font-s-strong-14, 500 14px/22px var(--dsw-font-family, sans-serif));
        letter-spacing: normal;
      }
      .af-draft-num {
        display: inline-grid; place-items: center; min-width: 23px; height: 23px; padding: 0 5px;
        border-radius: 999px; background: var(--af-blue);
        color: var(--dsw-alias-label-on-color, var(--dsw-alias-bg-base));
        font: var(--dsw-font-xs-strong-13, 500 13px/20px var(--dsw-font-family, sans-serif));
        line-height: 1;
        box-shadow: 0 2px 10px color-mix(in srgb, var(--af-blue) 35%, transparent);
      }
      .af-draft-label {
        display: flex; align-items: center; gap: 6px; color: var(--dsw-alias-label-secondary);
        font-family: var(--dsw-font-family, inherit); font-size: 12px; font-weight: 500; line-height: 18px;
      }
      .af-draft-label::before {
        content: ''; flex: none; width: 5px; height: 5px; border-radius: 50%; background: var(--af-blue);
      }
      .af-draft-quote {
        margin: -5px 0 0; padding: 9px 11px; max-height: 76px; overflow: auto;
        border-left: 3px solid var(--af-blue); border-radius: 0 8px 8px 0;
        background: color-mix(in srgb, var(--af-blue) 6%, var(--dsw-alias-bg-base));
        color: var(--dsw-alias-label-primary);
        font: var(--dsw-font-xs-13, 13px/20px var(--dsw-font-family, sans-serif));
        line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere;
      }
      .af-draft-input {
        box-sizing: border-box; width: 100%; min-height: 88px; resize: vertical;
        padding: 10px 11px; border-radius: 10px;
        border: 1px solid var(--dsw-alias-border-l2);
        outline: none; background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font: var(--dsw-font-xs-13, 13px/20px var(--dsw-font-family, sans-serif));
        line-height: 1.55;
        box-shadow: inset 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
        transition: border-color .15s ease, box-shadow .15s ease;
      }
      .af-draft-input::placeholder { color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }
      .af-draft-input:focus {
        border-color: var(--af-blue);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--af-blue) 22%, transparent),
          inset 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
      }
      .af-draft-input:disabled { opacity: .65; }
      .af-draft-error { color: var(--dsw-alias-state-error-primary); font-family: var(--dsw-font-family, inherit); font-size: 12px; overflow-wrap: anywhere; }
      .af-sr-only {
        position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
        overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
      }
      .af-draft-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
      .af-draft-hint { color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); font-family: var(--dsw-font-family, inherit); font-size: 12px; line-height: 18px; }
      .af-draft-actions { display: flex; align-items: center; gap: 8px; margin-left: auto; }
      .af-btn {
        height: 32px; padding: 0 13px; border-radius: 10px; border: 1px solid transparent;
        font: var(--dsw-font-xs-strong-13, 500 13px/20px var(--dsw-font-family, sans-serif));
        cursor: pointer; transition: background .15s ease, border-color .15s ease, opacity .15s ease;
      }
      .af-btn:disabled { opacity: .45; cursor: default; }
      .af-btn:focus-visible { outline: 2px solid var(--af-blue, var(--dsw-alias-button-info-fill, var(--dsw-alias-brand-primary))); outline-offset: 2px; }
      .af-btn-ghost {
        background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
        color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2);
      }
      .af-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
      .af-btn-primary {
        background: var(--af-blue, var(--dsw-alias-button-info-fill)); border-color: transparent;
        color: var(--dsw-alias-label-on-color, var(--dsw-alias-bg-base));
      }
      .af-btn-primary:hover:not(:disabled) { background: var(--af-blue-hover, var(--dsw-alias-button-info-hover, var(--af-blue))); }
      ::highlight(af-anchor) {
        background-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, transparent);
      }
      .af-directory {
        box-sizing: border-box; width: 100%; height: 100%; overflow: auto;
        padding: 30px clamp(18px, 4vw, 48px) 120px;
        color: var(--dsw-alias-label-primary); font-family: inherit;
      }
      .af-directory-inner { width: 100%; max-width: 880px; margin: 0 auto; }
      .af-directory-head {
        display: flex; align-items: flex-end; justify-content: space-between;
        gap: 16px; flex-wrap: wrap; margin-bottom: 18px;
      }
      .af-directory-title { margin: 0; font-size: 22px; line-height: 1.3; font-weight: 650; }
      .af-directory-count { margin: 0 0 2px; color: var(--dsw-alias-label-secondary); font-size: 13px; }
      .af-directory-hint { margin: -8px 0 18px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.55; }
      .af-directory-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
      .af-tree-children {
        list-style: none; margin: 10px 0 0 22px; padding: 0 0 0 18px;
        border-left: 1px solid var(--dsw-alias-border-l2);
        display: flex; flex-direction: column; gap: 10px;
      }
      .af-entry {
        box-sizing: border-box; width: 100%; display: flex; align-items: flex-start;
        gap: 12px; padding: 10px 14px; border-radius: 12px;
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-1); color: inherit;
        cursor: pointer; font: inherit; text-align: left;
        transition: background-color 0.16s ease, border-color 0.16s ease;
      }
      .af-entry:hover {
        background: var(--dsw-alias-bg-layer-2);
        border-color: color-mix(in srgb, var(--dsw-alias-button-info-fill, var(--dsw-alias-link)) 35%, var(--dsw-alias-border-l2));
      }
      .af-entry:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
      .af-entry-num {
        flex: none; display: inline-grid; place-items: center; min-width: 23px; height: 23px;
        padding: 0 5px; border-radius: 999px;
        background: var(--dsw-alias-button-info-fill, var(--dsw-alias-link));
        color: var(--dsw-alias-label-on-color, var(--dsw-alias-bg-base));
        font-size: 12px; font-weight: 700; line-height: 1;
      }
      .af-entry-body { display: flex; flex-direction: column; gap: 0; flex: 1; min-width: 0; }
      .af-entry-quote {
        padding-left: 10px; border-left: 2px solid var(--dsw-alias-button-info-fill, var(--dsw-alias-link));
        color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 23px;
        overflow-wrap: anywhere; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        min-width: 0;
      }
      .af-entry-details {
        display: grid; grid-template-rows: 0fr; opacity: 0; min-width: 0;
        transition: grid-template-rows 0.2s ease, opacity 0.15s ease, margin-top 0.2s ease;
      }
      .af-entry-details-inner {
        overflow: hidden; min-width: 0; min-height: 0;
        display: flex; flex-direction: column; gap: 6px;
      }
      .af-entry:hover .af-entry-quote,
      .af-entry:focus-visible .af-entry-quote {
        white-space: normal; overflow: visible; text-overflow: clip;
      }
      .af-entry:hover .af-entry-details,
      .af-entry:focus-visible .af-entry-details {
        grid-template-rows: 1fr; opacity: 1; margin-top: 6px;
      }
      .af-entry-question { font-size: 14px; font-weight: 550; line-height: 1.55; overflow-wrap: anywhere; white-space: pre-wrap; }
      .af-entry-meta { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.45; }
      .af-entry-open {
        flex: none; color: var(--dsw-alias-link, var(--dsw-alias-button-info-fill));
        font-size: 12px; font-weight: 600; white-space: nowrap; line-height: 23px;
      }
      .af-directory-state {
        padding: 34px 24px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 16px;
        text-align: center; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.6;
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 55%, transparent);
      }
      .af-directory-state strong { display: block; margin-bottom: 6px; color: var(--dsw-alias-label-primary); font-size: 15px; font-weight: 600; }
      .af-directory-state .af-btn { margin-top: 14px; }
      .af-branch-pane {
        display: flex; flex-direction: column; width: 100%; height: 100%;
        min-width: 0; min-height: 0; background: var(--dsw-alias-bg-base);
      }
      .af-crumb-bar {
        flex: none; display: flex; align-items: center; gap: 4px; flex-wrap: wrap;
        padding: 8px 14px; border-bottom: 1px solid var(--dsw-alias-border-l1);
        background: color-mix(in srgb, var(--dsw-alias-button-info-fill, var(--dsw-alias-link)) 6%, var(--dsw-alias-bg-layer-1));
        color: var(--dsw-alias-label-secondary);
        font: var(--dsw-font-xs-13, 13px/20px var(--dsw-font-family, sans-serif));
      }
      .af-crumb {
        appearance: none; border: 0; border-radius: 6px; padding: 2px 6px;
        background: transparent; color: var(--dsw-alias-label-secondary);
        font: inherit; cursor: pointer; max-width: 150px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .af-crumb:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
      .af-crumb:focus-visible { outline: 2px solid var(--dsw-alias-button-info-fill, var(--dsw-alias-link)); outline-offset: 1px; }
      .af-crumb.is-current {
        cursor: default; color: var(--dsw-alias-label-primary); font-weight: 500;
        background: color-mix(in srgb, var(--dsw-alias-button-info-fill, var(--dsw-alias-link)) 15%, transparent);
      }
      .af-crumb-sep { flex: none; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); padding: 0 1px; user-select: none; }
      .af-branch-chat { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; min-width: 0; }
      .af-branch-state {
        padding: 22px 16px; color: var(--dsw-alias-label-secondary);
        font: var(--dsw-font-xs-13, 13px/20px var(--dsw-font-family, sans-serif));
      }
    `

    function normalize(text) {
      return text.replace(/\s+/g, ' ').trim()
    }

    function truncate(text, limit) {
      const chars = Array.from(text)
      return chars.length <= limit ? text : chars.slice(0, limit - 1).join('') + '…'
    }

    function markerNumber(number) {
      if (Number.isInteger(number) && number >= 1) return String(number)
      return '#' + number
    }

    function sortAnchors(anchors) {
      return [...anchors].sort((left, right) => left.number - right.number)
    }

    function buildAnchorTree(anchors) {
      const sorted = sortAnchors(anchors)
      const ids = new Set(sorted.map(anchor => anchor.id))
      const children = new Map()
      for (const anchor of sorted) {
        const parentId = anchor.parentAnchorId && ids.has(anchor.parentAnchorId) ? anchor.parentAnchorId : null
        if (!children.has(parentId)) children.set(parentId, [])
        children.get(parentId).push(anchor)
      }
      const labels = new Map()
      const depths = new Map()
      const walk = (list, prefix, depth) => {
        list.forEach((anchor, index) => {
          const label = prefix === '' ? markerNumber(index + 1) : prefix + '.' + (index + 1)
          labels.set(anchor.id, label)
          depths.set(anchor.id, depth)
          walk(children.get(anchor.id) ?? [], label, depth + 1)
        })
      }
      walk(children.get(null) ?? [], '', 0)
      return { children, labels, depths, byId: new Map(sorted.map(anchor => [anchor.id, anchor])) }
    }

    function nextAnchorLabel(anchors, parentAnchorId = null) {
      const tree = buildAnchorTree(anchors)
      const siblings = tree.children.get(parentAnchorId ?? null) ?? []
      if (parentAnchorId === null || parentAnchorId === undefined) return markerNumber(siblings.length + 1)
      return (tree.labels.get(parentAnchorId) ?? markerNumber(siblings.length + 1)) + '.' + (siblings.length + 1)
    }

    function anchorChain(tree, anchor) {
      const chain = []
      const seen = new Set()
      let current = anchor
      while (current !== undefined && current !== null && !seen.has(current.id)) {
        seen.add(current.id)
        chain.unshift(current)
        current = current.parentAnchorId === null || current.parentAnchorId === undefined
          ? undefined
          : tree.byId.get(current.parentAnchorId)
      }
      return chain
    }

    function branchAddress(sessionId) {
      return RESOURCE_PREFIX + encodeURIComponent(sessionId)
    }

    function parseBranchAddress(address) {
      try {
        const url = new URL(address)
        if (url.protocol !== 'dsh-resource:' || url.hostname.toLowerCase() !== 'anchoredbranch') return null
        const parts = url.pathname.split('/').filter(Boolean)
        if (parts.length !== 2 || parts[0] !== 'session') return null
        return decodeURIComponent(parts[1])
      } catch {
        return null
      }
    }

    function conversationRoot(sessionId, variant) {
      const roots = document.querySelectorAll(
        '[data-conversation-content][data-conversation-variant="' + variant + '"]',
      )
      for (const root of roots) {
        if (root.getAttribute('data-conversation-session') !== sessionId) continue
        if (root.getClientRects().length === 0) continue
        const rect = root.getBoundingClientRect()
        if (rect.width <= 0 || rect.height <= 0) continue
        if (rect.right <= 0 || rect.left >= window.innerWidth || rect.bottom <= 0 || rect.top >= window.innerHeight) continue
        const style = window.getComputedStyle(root)
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue
        if (typeof root.checkVisibility === 'function'
          && !root.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue
        return root
      }
      return null
    }

    function mainConversationRoot(sessionId) {
      return conversationRoot(sessionId, 'main')
    }

    function highlightNameFor(sessionId) {
      let hash = 2166136261
      for (let index = 0; index < sessionId.length; index += 1) {
        hash ^= sessionId.charCodeAt(index)
        hash = Math.imul(hash, 16777619)
      }
      return 'af-anchor-' + (hash >>> 0).toString(36)
    }

    function focusConversationComposer(sessionId, variant = 'main') {
      try {
        const root = conversationRoot(sessionId, variant)
        if (root === null) return
        const target = root.querySelector(
          '[data-composer-seat] [contenteditable="true"], [data-composer-seat] textarea, [data-conversation-region="composer"] [contenteditable="true"]',
        )
        if (target instanceof HTMLElement) target.focus()
      } catch {
        // Focus restoration is a convenience and never blocks cancellation.
      }
    }

    function flattenElement(element) {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      const nodes = []
      let text = ''
      while (walker.nextNode()) {
        const node = walker.currentNode
        const value = node.nodeValue ?? ''
        if (value.length === 0) continue
        nodes.push({ node, start: text.length, end: text.length + value.length })
        text += value
      }
      return { nodes, text }
    }

    function pointAt(nodes, offset) {
      for (const part of nodes) {
        if (offset >= part.start && offset <= part.end) {
          return [part.node, offset - part.start]
        }
      }
      const last = nodes[nodes.length - 1]
      return last === undefined ? null : [last.node, last.end - last.start]
    }

    function rangeFromOffsets(flat, start, end) {
      if (start < 0 || end > flat.text.length || end <= start) return null
      const startPoint = pointAt(flat.nodes, start)
      const endPoint = pointAt(flat.nodes, end)
      if (startPoint === null || endPoint === null) return null
      try {
        const range = document.createRange()
        range.setStart(startPoint[0], startPoint[1])
        range.setEnd(endPoint[0], endPoint[1])
        return range
      } catch {
        return null
      }
    }

    /**
     * Turn the live browser selection into serializable anchor facts. Settled
     * assistant prose in either the main conversation or our embedded branch
     * conversation is eligible; the caller decides whether that occurrence
     * owns an anchor store.
     */
    function captureSelection(sessionId) {
      try {
        const selection = window.getSelection()
        if (selection === null || selection.rangeCount === 0 || selection.isCollapsed) return null
        const range = selection.getRangeAt(0)
        if (range.collapsed) return null
        const startElement = range.startContainer.nodeType === 1
          ? range.startContainer
          : range.startContainer.parentElement
        if (startElement === null) return null
        const root = startElement.closest('[data-conversation-content]')
        if (root === null
          || !['main', 'embedded'].includes(root.getAttribute('data-conversation-variant'))
          || root.getAttribute('data-conversation-session') !== sessionId) return null
        const source = startElement.closest('[data-text-interaction-source]')
        if (source === null || !root.contains(source)
          || source.closest('[data-variant="think"]') !== null
          || source.closest('[hidden], [inert], [data-text-interaction-exclude]') !== null) return null
        // Match the host's paragraph-selection rule: a selection that ends in
        // trailing whitespace just after this text source is clamped to it.
        let selectedRange = range.cloneRange()
        if (!source.contains(selectedRange.endContainer)) {
          const tail = selectedRange.cloneRange()
          tail.setStart(source, source.childNodes.length)
          if (tail.toString().trim() !== '') return null
          selectedRange.setEnd(source, source.childNodes.length)
        }
        if (selectedRange.collapsed) return null
        const seat = source.closest('[data-chat-flow-kind]')
        if (seat === null
          || seat.getAttribute('data-chat-flow-kind') !== 'assistant-step'
          || !root.contains(seat)) return null
        const nodeKey = seat.getAttribute('data-chat-node-key')
        if (nodeKey === null || nodeKey === '') return null
        const flat = flattenElement(source)
        if (flat.text.length === 0) return null
        const prefixRange = document.createRange()
        prefixRange.selectNodeContents(source)
        prefixRange.setEnd(selectedRange.startContainer, selectedRange.startOffset)
        let start = prefixRange.toString().length
        const throughRange = document.createRange()
        throughRange.selectNodeContents(source)
        throughRange.setEnd(selectedRange.endContainer, selectedRange.endOffset)
        let end = throughRange.toString().length
        if (!(end > start) || end > flat.text.length) return null
        while (start < end && /\s/.test(flat.text[start])) start += 1
        while (end > start && /\s/.test(flat.text[end - 1])) end -= 1
        if (end <= start) return null
        const turnRaw = seat.getAttribute('data-chat-turn')
        const turn = turnRaw === null || turnRaw === '' ? -1 : Number(turnRaw)
        const rect = selectedRange.getBoundingClientRect()
        return {
          nodeKey,
          turn: Number.isFinite(turn) ? turn : -1,
          quote: flat.text.slice(start, end),
          prefix: flat.text.slice(Math.max(0, start - 40), start),
          suffix: flat.text.slice(end, Math.min(flat.text.length, end + 40)),
          messageId: nodeKey,
          messageSeq: null,
          anchorRect: {
            left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom,
            width: rect.width, height: rect.height,
          },
        }
      } catch {
        return null
      }
    }

    function enrichAnchor(info, chat) {
      try {
        const node = chat?.nodes?.get?.(info.nodeKey)
        const final = node?.data?.finalNode
        if (final !== undefined) {
          if (typeof final.messageId === 'string') info.messageId = final.messageId
          if (Number.isFinite(final.seq)) info.messageSeq = final.seq
          if (Number.isFinite(final.turn)) info.turn = final.turn
        }
      } catch {
        // DOM facts are enough to persist and relocate the anchor.
      }
      if (info.messageSeq === null) info.messageSeq = 0
      return info
    }

    /**
     * The branch starts at the end of the complete turn containing the chosen
     * answer. Falling back to the current tail keeps an open turn forkable.
     */
    function computeForkSeq(ctx, sessionId, info) {
      try {
        const binding = ctx.sessions.binding(sessionId)
        if (binding === undefined) return null
        const entries = binding.eventSource.getSnapshot().entries
        const events = entries.filter(entry => entry.type === 'event').map(entry => entry.event)
        if (events.length === 0) return null
        let turn = info.turn
        if (info.messageSeq !== null && info.messageSeq > 0) {
          const index = events.findIndex(event => event.seq === info.messageSeq)
          if (index >= 0) {
            if (turn < 0 && Number.isFinite(events[index].data?.turn)) turn = events[index].data.turn
            for (let cursor = index + 1; cursor < events.length; cursor += 1) {
              const event = events[cursor]
              if (event.type === 'turn/end' && (turn < 0 || event.data.turn === turn)) return event.seq
              if (event.type === 'turn/start' && turn >= 0 && event.data.turn !== turn) {
                return events[cursor - 1].seq
              }
            }
            // No committed end boundary is visible. The turn may still be
            // running (tools or a later step); never silently fork the tail.
            return null
          }
        }
        if (turn >= 0) {
          const ended = events.find(event => event.type === 'turn/end' && event.data.turn === turn)
          if (ended !== undefined) return ended.seq
        }
        return null
      } catch {
        return null
      }
    }

    function findQuoteIndex(text, anchor) {
      const candidates = []
      let from = 0
      while (from <= text.length) {
        const at = text.indexOf(anchor.quote, from)
        if (at < 0) break
        candidates.push(at)
        from = at + Math.max(1, anchor.quote.length)
      }
      if (candidates.length === 0) return -1
      const contextual = candidates.find((at) => {
        const before = text.slice(Math.max(0, at - anchor.prefix.length), at)
        const after = text.slice(at + anchor.quote.length, at + anchor.quote.length + anchor.suffix.length)
        return before === anchor.prefix && after === anchor.suffix
      })
      if (contextual !== undefined) return contextual
      return candidates.length === 1 ? candidates[0] : -1
    }

    function deepestTextSources(seat) {
      const all = [...seat.querySelectorAll('[data-text-interaction-source]')]
      return all.filter(source => !all.some(other => other !== source && source.contains(other)))
    }

    function locateAnchor(anchor, root) {
      const seats = [...root.querySelectorAll('[data-chat-node-key]')]
        .filter(element => element.getAttribute('data-chat-node-key') === anchor.nodeKey)
      for (const seat of seats) {
        for (const source of deepestTextSources(seat)) {
          const flat = flattenElement(source)
          const at = findQuoteIndex(flat.text, anchor)
          if (at < 0) continue
          const range = rangeFromOffsets(flat, at, at + anchor.quote.length)
          if (range === null) continue
          const rects = [...range.getClientRects()].filter(rect => rect.width > 0 && rect.height > 0)
          const rect = rects[rects.length - 1]
          if (rect === undefined) return null
          return { range, rect }
        }
      }
      return null
    }

    function clearHighlights(name) {
      try {
        if (typeof CSS !== 'undefined' && CSS.highlights !== undefined) CSS.highlights.delete(name)
      } catch {
        // CSS Custom Highlight API is optional.
      }
    }

    function applyHighlights(name, ranges) {
      try {
        if (typeof CSS === 'undefined' || CSS.highlights === undefined || typeof Highlight !== 'function') return
        if (ranges.length === 0) {
          CSS.highlights.delete(name)
          return
        }
        const highlight = new Highlight()
        for (const range of ranges) highlight.add(range)
        CSS.highlights.set(name, highlight)
      } catch {
        // Highlighting is a progressive enhancement; markers still work.
      }
    }

    function samePositions(left, right) {
      const leftKeys = Object.keys(left)
      const rightKeys = Object.keys(right)
      if (leftKeys.length !== rightKeys.length) return false
      return rightKeys.every(key => left[key] !== undefined
        && left[key].left === right[key].left && left[key].top === right[key].top)
    }

    function selectionContextFor(snapshot, conversationSessionId) {
      // A nested branch is an ordinary session and can also be opened from
      // the left sidebar as a top-level conversation. Anchor ownership must
      // win over the DOM occurrence variant: the branch is still a branch.
      for (const [mainSessionId, session] of Object.entries(snapshot.sessions)) {
        if (session.loaded !== true) continue
        const parentAnchor = (session.anchors ?? []).find(anchor => anchor.branchSessionId === conversationSessionId)
        if (parentAnchor !== undefined) {
          return { mainSessionId, parentAnchor, isMain: false }
        }
      }
      const owner = snapshot.owners?.[conversationSessionId]
      if (owner?.loaded === true) {
        if (owner.mainSessionId === null || owner.mainSessionId === undefined) {
          const direct = snapshot.sessions[conversationSessionId]
          if (direct?.loaded === true) {
            return { mainSessionId: conversationSessionId, parentAnchor: null, isMain: true }
          }
          return null
        }
        const main = snapshot.sessions[owner.mainSessionId]
        if (main?.loaded === true) {
          const parentAnchor = (main.anchors ?? []).find(anchor => anchor.id === owner.parentAnchorId)
            ?? (main.anchors ?? []).find(anchor => anchor.branchSessionId === conversationSessionId)
          if (parentAnchor !== undefined) {
            return { mainSessionId: owner.mainSessionId, parentAnchor, isMain: false }
          }
        }
        return null
      }
      return null
    }

    function createStore(ctx, t) {
      let state = { sessions: {}, drafts: {}, owners: {}, hiddenBranches: [] }
      const listeners = new Set()
      const loadGenerations = new Map()
      const mutationEpochs = new Map()
      const emit = () => {
        for (const listener of [...listeners]) listener()
      }
      const setState = (mutate) => {
        state = mutate(state)
        emit()
      }
      const subscribe = (listener) => {
        listeners.add(listener)
        return () => { listeners.delete(listener) }
      }
      const getSnapshot = () => state
      const getSession = sessionId => state.sessions[sessionId]

      const updateSession = (sessionId, patch) => {
        setState(previous => ({
          ...previous,
          sessions: {
            ...previous.sessions,
            [sessionId]: {
              loaded: false, loading: false, error: null, anchors: [],
              ...(previous.sessions[sessionId] ?? {}),
              ...patch,
            },
          },
        }))
      }

      const updateOwner = (conversationSessionId, patch) => {
        setState(previous => ({
          ...previous,
          owners: {
            ...previous.owners,
            [conversationSessionId]: {
              loading: false, loaded: false, error: null,
              mainSessionId: null, parentAnchorId: null,
              ...(previous.owners?.[conversationSessionId] ?? {}),
              ...patch,
            },
          },
        }))
      }

      const request = async (path, init = {}) => {
        const response = await fetch('api/anchored-followups.' + path, {
          ...init,
          headers: {
            ...(init.body === undefined ? {} : { 'content-type': 'application/json' }),
            ...(init.headers ?? {}),
          },
        })
        let payload
        try {
          payload = await response.json()
        } catch {
          payload = undefined
        }
        if (!response.ok || payload === undefined || payload.ok !== true) {
          throw new Error(payload?.error ?? ('HTTP ' + response.status))
        }
        return payload
      }

      const ensureSession = async (sessionId, force = false) => {
        const current = state.sessions[sessionId]
        if (!force && (current?.loading === true || current?.loaded === true)) return
        const generation = (loadGenerations.get(sessionId) ?? 0) + 1
        loadGenerations.set(sessionId, generation)
        const epoch = mutationEpochs.get(sessionId) ?? 0
        updateSession(sessionId, { loading: true, error: null })
        try {
          const payload = await request('list?sessionId=' + encodeURIComponent(sessionId))
          if (loadGenerations.get(sessionId) !== generation) return
          if ((mutationEpochs.get(sessionId) ?? 0) !== epoch) {
            // A newer local create/update owns the anchor list; never let a
            // response started before it overwrite that newer state.
            updateSession(sessionId, { loading: false, error: null })
            return
          }
          updateSession(sessionId, {
            loading: false, loaded: true, error: null, anchors: sortAnchors(payload.anchors ?? []),
          })
        } catch (error) {
          if (loadGenerations.get(sessionId) !== generation) return
          updateSession(sessionId, {
            loading: false, error: error instanceof Error ? error.message : String(error),
          })
        }
      }

      // Resolve whether a conversation shown by DSH is a root/main chat or
      // one of our nested branches. A branch can be opened as a normal main
      // session from the sidebar, especially after the right-sidebar tab has
      // been closed. Always load its owning conversation's anchors, so the
      // selection action and markers do not depend on which view was mounted
      // first or whether a tab was restored from layout.
      const ensureConversation = async (conversationId, force = false) => {
        let owner = state.owners?.[conversationId]
        if (!force && owner?.loading === true && owner?.loaded !== true) return
        if (force || owner === undefined) {
          if (!force && owner?.loading === true) return
          updateOwner(conversationId, { loading: true, loaded: false, error: null })
          try {
            const payload = await request('owner?sessionId=' + encodeURIComponent(conversationId))
            owner = payload.owner ?? null
            updateOwner(conversationId, {
              loading: false, loaded: true, error: null,
              mainSessionId: owner?.mainSessionId ?? null,
              parentAnchorId: owner?.parentAnchorId ?? null,
            })
          } catch (error) {
            updateOwner(conversationId, {
              loading: false, loaded: true,
              error: error instanceof Error ? error.message : String(error),
              mainSessionId: null, parentAnchorId: null,
            })
            owner = null
          }
        }
        owner = state.owners?.[conversationId]
        if (owner?.loaded !== true) return
        if (owner?.loaded === true && typeof owner.mainSessionId === 'string') {
          await ensureSession(owner.mainSessionId, force)
        } else {
          await ensureSession(conversationId, force)
        }
      }

      const refreshHiddenBranches = async () => {
        try {
          const payload = await request('branches')
          setState(previous => ({
            ...previous,
            hiddenBranches: Array.isArray(payload.branchSessionIds) ? payload.branchSessionIds : [],
          }))
        } catch {
          // Sidebar hiding is presentation only; it must never affect anchors or chats.
        }
      }

      const beginDraft = (sessionId, info) => {
        setState(previous => ({
          ...previous,
          drafts: {
            ...previous.drafts,
            [sessionId]: {
              ...info, busy: false, error: null,
              branchSessionId: null, branchTitle: null, promptAccepted: false,
              prepared: false, anchorSaved: false,
              requestId: 'af_' + (
                typeof globalThis.crypto?.randomUUID === 'function'
                  ? globalThis.crypto.randomUUID()
                  : Date.now().toString(36) + '_' + Math.random().toString(36).slice(2)
              ),
            },
          },
        }))
      }

      const patchDraft = (sessionId, patch) => {
        setState(previous => {
          const current = previous.drafts[sessionId]
          if (current === undefined) return previous
          return {
            ...previous,
            drafts: { ...previous.drafts, [sessionId]: { ...current, ...patch } },
          }
        })
      }

      const cancelDraft = (conversationId) => {
        let draft
        setState(previous => {
          if (previous.drafts[conversationId] === undefined) return previous
          draft = previous.drafts[conversationId]
          const drafts = { ...previous.drafts }
          delete drafts[conversationId]
          return { ...previous, drafts }
        })
        if (draft !== undefined) {
          window.setTimeout(() => {
            const variant = mainConversationRoot(draft.sourceSessionId) !== null ? 'main' : 'embedded'
            focusConversationComposer(
              draft.sourceSessionId,
              variant,
            )
          }, 0)
        }
      }

      const submitDraft = async (conversationId, rawText) => {
        const draft = state.drafts[conversationId]
        if (draft === undefined || draft.busy === true) return
        const question = rawText.trim()
        if (question === '') {
          patchDraft(conversationId, { error: t('errorEmpty') })
          return
        }
        const mainSessionId = draft.mainSessionId
        if (state.sessions[mainSessionId]?.loaded !== true) {
          patchDraft(conversationId, { error: t('stillLoading') })
          return
        }
        const forkSeq = computeForkSeq(ctx, conversationId, {
          turn: draft.turn,
          messageSeq: draft.messageSeq ?? 0,
        })
        if (forkSeq === null) {
          patchDraft(conversationId, { error: t('turnOpen') })
          return
        }
        patchDraft(conversationId, { busy: true, error: null, forkSeq })
        let childId = draft.branchSessionId
        let title = draft.branchTitle
        const isTopLevel = draft.parentAnchorId === null || draft.parentAnchorId === undefined
        let label = draft.label ?? (isTopLevel
          ? nextAnchorLabel(state.sessions[mainSessionId]?.anchors ?? EMPTY_ANCHORS, null)
          : '')
        try {
          if (draft.anchorSaved !== true) {
            if (draft.prepared !== true) {
              await request('prepare', {
                method: 'POST',
                body: JSON.stringify({
                  mainSessionId,
                  sourceSessionId: conversationId,
                  parentAnchorId: draft.parentAnchorId ?? null,
                  nodeKey: draft.nodeKey,
                  turn: draft.turn,
                  forkSeq,
                  messageId: draft.messageId ?? draft.nodeKey,
                  messageSeq: draft.messageSeq ?? 0,
                  quote: draft.quote,
                  prefix: draft.prefix,
                  suffix: draft.suffix,
                  question,
                }),
              })
              patchDraft(conversationId, { prepared: true })
            }
            if (childId === null || childId === undefined) {
              if (isTopLevel) {
                const forked = await request('fork', {
                  method: 'POST',
                  body: JSON.stringify({ sourceSessionId: conversationId, atSeq: forkSeq }),
                })
                if (typeof forked.sessionId !== 'string' || forked.sessionId === '') {
                  throw new Error('anchored follow-up fork did not return a session id')
                }
                childId = forked.sessionId
              } else {
                childId = await ctx.sessions.fork({ sessionId: conversationId, atSeq: forkSeq })
              }
              title = t('branchTitlePrefix') + ' ' + label
                + ' · ' + truncate(normalize(draft.quote), 28)
              patchDraft(conversationId, { branchSessionId: childId, branchTitle: title })
            }
            if (title === null || title === undefined) {
              title = t('branchTitlePrefix') + ' ' + label
                + ' · ' + truncate(normalize(draft.quote), 28)
            }
            const payload = await request('create', {
              method: 'POST',
              body: JSON.stringify({
                mainSessionId,
                sourceSessionId: conversationId,
                parentAnchorId: draft.parentAnchorId ?? null,
                nodeKey: draft.nodeKey,
                turn: draft.turn,
                forkSeq,
                messageId: draft.messageId ?? draft.nodeKey,
                messageSeq: draft.messageSeq ?? 0,
                quote: draft.quote,
                prefix: draft.prefix,
                suffix: draft.suffix,
                branchSessionId: childId,
                branchTitle: title,
                question,
              }),
            })
            const anchor = payload.anchor
            const nextAnchors = sortAnchors([
              ...(state.sessions[mainSessionId]?.anchors ?? []).filter(item => item.id !== anchor.id),
              anchor,
            ])
            label = buildAnchorTree(nextAnchors).labels.get(anchor.id) ?? label
            title = t('branchTitlePrefix') + ' ' + label
              + ' · ' + truncate(normalize(draft.quote), 28)
            mutationEpochs.set(mainSessionId, (mutationEpochs.get(mainSessionId) ?? 0) + 1)
            setState(previous => {
              const session = previous.sessions[mainSessionId] ?? {
                loaded: true, loading: false, error: null, anchors: [],
              }
              const anchors = sortAnchors([
                ...(session.anchors ?? []).filter(item => item.id !== anchor.id),
                anchor,
              ])
              const current = previous.drafts[conversationId]
              const drafts = current === undefined ? previous.drafts : {
                ...previous.drafts,
                [conversationId]: {
                  ...current, busy: true, error: null, anchorSaved: true, prepared: true,
                  label, branchTitle: title, branchSessionId: childId,
                },
              }
              return {
                ...previous,
                sessions: {
                  ...previous.sessions,
                  [mainSessionId]: { ...session, loaded: true, loading: false, error: null, anchors },
                },
                drafts,
                hiddenBranches: (previous.hiddenBranches ?? []).includes(childId)
                  ? previous.hiddenBranches
                  : [...(previous.hiddenBranches ?? []), childId],
              }
            })
          }
          const current = state.drafts[conversationId]
          if (current === undefined) return
          if (current.promptAccepted !== true) {
            const reference = ctx.sessions.retain(childId, {
              source: 'anchoredFollowup',
              facets: { conversation: true },
            })
            try {
              const binding = await reference.ready
              if (title !== null) {
                try {
                  await binding.session.rename(title)
                } catch {
                  // A title is cosmetic; the branch remains usable with its inherited title.
                }
              }
              const quoted = draft.quote.split(/\r?\n/).map(line => '> ' + line).join('\n')
              const promptText = t('promptIntro') + '\n\n' + quoted + '\n\n' + t('promptAsk') + question
              const result = await binding.session.prompt(
                [{ type: 'text', text: promptText }],
                'queue',
                undefined,
                draft.requestId,
              )
              if (result === undefined || result.ok !== true) {
                const reason = result?.error?.message ?? result?.error?.code
                throw new Error(reason === undefined ? 'prompt was not accepted' : String(reason))
              }
              patchDraft(conversationId, { promptAccepted: true })
            } finally {
              reference.release()
            }
          }
          setState(previous => {
            if (previous.drafts[conversationId] === undefined) return previous
            const drafts = { ...previous.drafts }
            delete drafts[conversationId]
            return { ...previous, drafts }
          })
          ctx.sidebarRight.openResource(branchAddress(childId), {
            kind: 'anchoredbranch',
            destination: 'sidebar',
          })
        } catch (error) {
          const detail = error instanceof Error ? error.message : String(error)
          patchDraft(conversationId, { busy: false, error: t('failed') + ' ' + detail })
        }
      }

      return {
        subscribe, getSnapshot, getSession, ensureSession, ensureConversation, refreshHiddenBranches, beginDraft, patchDraft,
        cancelDraft, submitDraft,
      }
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'sidebarRight', 'resources', 'sidebarRightTabs'],

      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICTS), 'anchored-followups: locale')
        const t = ctx.locale.bind(NS)
        const store = createStore(ctx, t)

        // Nested branches are ordinary DSH sessions because native side
        // conversations cannot nest. Keep them out of the left session list
        // without archiving them (archived sessions cannot run further turns).
        // The selector only targets the workspace browser's own row key.
        ctx.effect(() => {
          void store.refreshHiddenBranches()
          const style = document.createElement('style')
          style.setAttribute('data-anchored-followups', 'hide-nested-branches')
          document.head.appendChild(style)
          const update = () => {
            const ids = store.getSnapshot().hiddenBranches ?? []
            const selector = ids.map((id) => {
              const escaped = String(id).replace(/["\\]/g, '\\$&')
              return '[data-row-key="session:' + escaped + '"]'
            }).join(',')
            const css = selector === '' ? '' : selector + ' { display: none !important; }'
            if (style.textContent !== css) style.textContent = css
          }
          const unsubscribe = store.subscribe(update)
          update()
          return () => {
            unsubscribe()
            style.remove()
          }
        }, 'anchored-followups: hide nested branches from the left sidebar')

        function openAnchoredBranch(anchor) {
          ctx.sidebarRight.openResource(branchAddress(anchor.branchSessionId), {
            kind: 'anchoredbranch',
            destination: 'sidebar',
          })
        }

        function AnchoredConversationView(props) {
          return h(Fragment, null, props.renderSlot('conversation.session', { view: 'chat' }))
        }

        function AnchoredConversationPanel(props) {
          const { sessionId, useSession, useConversation, useSessions, renderFactorySlot } = props
          const session = useSession(value => value)
          const conversation = useConversation(value => value)
          const active = conversation.activeTargets.size > 0
            || (!session.blank && !session.awaitingFirstTurn)
            || session.running
          const shellPhase = active ? 'active' : session.promptAttempted ? 'engaging' : 'blank'
          const summaryBlank = useSessions(state => state.byId[sessionId]?.blank)
          const settling = shellPhase === 'blank' && session.openState === 'loading' && summaryBlank !== true
          const hero = shellPhase === 'blank' && (session.openState === 'open' || summaryBlank === true)
          const phase = settling ? 'settling' : hero ? 'hero' : 'active'
          const onWorkspaceSelected = (workspaceId, adopt) => {
            const uiWorkspace = ctx.get('uiWorkspace')
            if (uiWorkspace === undefined) return Promise.resolve()
            return uiWorkspace.openWorkspace(workspaceId, adopt)
          }
          return renderFactorySlot('conversation.content', {
            variant: 'embedded', phase, hero, onWorkspaceSelected,
          }, {
            slots: { views: AnchoredConversationView },
          })
        }

        function AnchoredChatTab({ sessionId, useTabInfo, useResource, SessionProvider, renderSlot, t: translate }) {
          const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
          const { tab } = useTabInfo()
          const branchSessionId = parseBranchAddress(tab.contentId)
          const resource = useResource(tab.contentId)
          useEffect(() => {
            void store.ensureConversation(sessionId)
          }, [sessionId])
          const owner = snapshot.owners?.[sessionId]
          const mainStoreId = owner?.loaded === true && typeof owner.mainSessionId === 'string'
            ? owner.mainSessionId
            : sessionId
          const session = snapshot.sessions[mainStoreId]
          const allAnchors = session?.anchors ?? EMPTY_ANCHORS
          const tree = useMemo(() => buildAnchorTree(allAnchors), [allAnchors])
          const current = allAnchors.find(anchor => anchor.branchSessionId === branchSessionId)
          const chain = current === undefined ? [] : anchorChain(tree, current)
          const crumbs = [h('button', {
            key: 'root',
            type: 'button',
            className: 'af-crumb',
            title: translate('closeCurrentBranch'),
            onClick: () => {
              if (ctx.sidebarRight.isExpanded()) ctx.sidebarRight.toggleExpanded()
            },
          }, translate('rootConversation'))]
          chain.forEach((anchor, index) => {
            const label = tree.labels.get(anchor.id) ?? markerNumber(anchor.number)
            crumbs.push(h('span', { key: 'sep-' + anchor.id, className: 'af-crumb-sep', 'aria-hidden': true }, '›'))
            if (index === chain.length - 1) {
              crumbs.push(h('span', {
                key: 'current-' + anchor.id,
                className: 'af-crumb is-current',
                'aria-current': 'page',
                title: normalize(anchor.quote),
              }, label))
            } else {
              crumbs.push(h('button', {
                key: 'ancestor-' + anchor.id,
                type: 'button',
                className: 'af-crumb',
                title: normalize(anchor.quote),
                onClick: () => { openAnchoredBranch(anchor) },
              }, label))
            }
          })
          if (chain.length === 0) {
            crumbs.push(h('span', { key: 'sep-unknown', className: 'af-crumb-sep', 'aria-hidden': true }, '›'))
            crumbs.push(h('span', { key: 'current-unknown', className: 'af-crumb is-current' }, translate('indexLabel')))
          }
          let pane
          if (resource.value === undefined) {
            pane = resource.status === 'failed'
              ? h('div', { className: 'af-branch-state', role: 'alert' },
                translate('failed') + ' ' + (resource.failure?.message ?? ''))
              : h('div', { className: 'af-branch-state', role: 'status' }, translate('branchLoading'))
          } else {
            pane = h('div', { className: 'af-branch-chat' },
              h(SessionProvider, { session: resource.value.reference },
                renderSlot('anchored.branch.conversation', {})))
          }
          return h('div', { className: 'af-branch-pane' },
            h('nav', { className: 'af-crumb-bar', 'aria-label': translate('breadcrumbLabel') }, ...crumbs),
            pane)
        }

        function SelectionAction({ sessionId, useChat, clearSelection, dismiss, t: translate }) {
          const chat = useChat(snapshot => snapshot)
          const pluginState = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
          const context = selectionContextFor(pluginState, sessionId)
          useEffect(() => {
            if (context === null) void store.ensureConversation(sessionId)
          }, [sessionId, context === null])
          const info = context !== null && pluginState.drafts[sessionId] === undefined
            ? captureSelection(sessionId)
            : null
          if (info === null) return null
          enrichAnchor(info, chat)
          const forkSeq = computeForkSeq(ctx, sessionId, info)
          if (forkSeq === null) return null
          return h('button', {
            type: 'button',
            className: 'af-select-action',
            onPointerDown: (event) => { event.preventDefault() },
            onClick: () => {
              const next = captureSelection(sessionId)
              if (next === null) return
              enrichAnchor(next, chat)
              const resolvedForkSeq = computeForkSeq(ctx, sessionId, next)
              if (resolvedForkSeq === null) return
              const fresh = store.getSnapshot()
              const freshContext = selectionContextFor(fresh, sessionId)
              if (freshContext === null) return
              const anchors = fresh.sessions[freshContext.mainSessionId]?.anchors ?? EMPTY_ANCHORS
              const parentId = freshContext.parentAnchor?.id ?? null
              store.beginDraft(sessionId, {
                ...next,
                forkSeq: resolvedForkSeq,
                mainSessionId: freshContext.mainSessionId,
                sourceSessionId: sessionId,
                parentAnchorId: parentId,
                label: nextAnchorLabel(anchors, parentId),
              })
              clearSelection()
              dismiss()
            },
          }, translate('action'))
        }

        function DraftPopover({ sessionId, draft, anchorRect, t: translate }) {
          const [text, setText] = useState('')
          const inputRef = useRef(null)
          useEffect(() => {
            inputRef.current?.focus()
          }, [])
          const busy = draft.busy === true
          useEffect(() => {
            const onKeyDown = (event) => {
              if (event.key !== 'Escape' || busy) return
              event.preventDefault()
              store.cancelDraft(sessionId)
            }
            document.addEventListener('keydown', onKeyDown, true)
            return () => { document.removeEventListener('keydown', onKeyDown, true) }
          }, [busy, sessionId])
          const width = Math.min(380, Math.max(256, window.innerWidth - 24))
          const left = Math.max(12, Math.min(anchorRect.left, window.innerWidth - width - 12))
          let top = anchorRect.bottom + 10
          if (top + 260 > window.innerHeight) top = Math.max(12, anchorRect.top - 280)
          const canSend = text.trim() !== '' && !busy
          const submit = () => {
            if (!canSend) return
            void store.submitDraft(sessionId, text)
          }
          return h('div', {
            className: 'af-draft', role: 'dialog', 'aria-label': translate('action'),
            'aria-busy': busy ? 'true' : 'false',
            style: { left: left + 'px', top: top + 'px', width: width + 'px' },
          },
          h('div', { className: 'af-draft-head' },
            h('div', { className: 'af-draft-heading' },
              h('span', { className: 'af-draft-icon', 'aria-hidden': true },
                h('svg', {
                  viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none',
                  stroke: 'currentColor', strokeWidth: 1.8,
                  strokeLinecap: 'round', strokeLinejoin: 'round',
                },
                h('path', { d: 'M5.5 4.5h13a3 3 0 0 1 3 3v6.5a3 3 0 0 1-3 3h-5.8L8 20.5V17H5.5a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3Z' }),
                h('path', { d: 'M8 9h8M8 12.5h5M16 12.5v4.5m-1.8-1.8L16 17l1.8-1.8' }))),
              h('span', { className: 'af-draft-title' }, translate('action'))),
            h('span', { className: 'af-draft-num', 'aria-hidden': true }, draft.label),
          ),
          h('div', { className: 'af-draft-label' }, translate('quoteLabel')),
          h('blockquote', { className: 'af-draft-quote' }, draft.quote),
          h('textarea', {
            ref: inputRef,
            className: 'af-draft-input',
            value: text,
            placeholder: translate('placeholder'),
            'aria-label': translate('quoteLabel') + ' — ' + translate('action'),
            disabled: busy,
            rows: 3,
            onChange: (event) => {
              setText(event.target.value)
              if (draft.error !== null) store.patchDraft(sessionId, { error: null })
            },
            onKeyDown: (event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                submit()
              }
            },
          }),
          draft.error === null ? null : h('div', { className: 'af-draft-error', role: 'alert' }, draft.error),
          h('div', { className: 'af-draft-foot' },
            h('span', { className: 'af-draft-hint' }, translate('hint')),
            h('div', { className: 'af-draft-actions' },
              h('span', { className: 'af-sr-only', role: 'status', 'aria-live': 'polite' },
                busy ? translate('sending') : ''),
              h('button', {
                type: 'button', className: 'af-btn af-btn-ghost', disabled: busy,
                onClick: () => { store.cancelDraft(sessionId) },
              }, translate('cancel')),
              h('button', {
                type: 'button', className: 'af-btn af-btn-primary', disabled: !canSend,
                onClick: submit,
              }, busy ? translate('sending') : translate('send')),
            ),
          ))
        }

        function FollowupDirectoryView({ sessionId, t: translate }) {
          const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
          const owner = snapshot.owners?.[sessionId]
          const mainStoreId = owner?.loaded === true && typeof owner.mainSessionId === 'string'
            ? owner.mainSessionId
            : sessionId
          const session = snapshot.sessions[mainStoreId]
          const anchors = session?.anchors ?? EMPTY_ANCHORS
          const tree = useMemo(() => buildAnchorTree(anchors), [anchors])

          useEffect(() => {
            void store.ensureConversation(sessionId)
          }, [sessionId])

          const openFromDirectory = (anchor) => {
            ctx.sidebarRight.openResource(branchAddress(anchor.branchSessionId), {
              kind: 'anchoredbranch',
              destination: 'sidebar',
            })
          }

          const renderEntry = (anchor) => {
            const label = tree.labels.get(anchor.id) ?? markerNumber(anchor.number)
            const created = new Date(anchor.createdAt)
            const time = Number.isNaN(created.getTime()) ? '' : created.toLocaleString()
            const children = tree.children.get(anchor.id) ?? []
            return h('li', { key: anchor.id },
              h('button', {
                type: 'button', className: 'af-entry',
                title: normalize(anchor.quote) + '\n' + anchor.question,
                'aria-label': translate('directoryOpen') + ' ' + label
                  + ': ' + normalize(anchor.question),
                onClick: () => { openFromDirectory(anchor) },
              },
              h('span', { className: 'af-entry-num', 'aria-hidden': true }, label),
              h('span', { className: 'af-entry-body' },
                h('span', { className: 'af-entry-quote' }, normalize(anchor.quote)),
                h('span', { className: 'af-entry-details' },
                  h('span', { className: 'af-entry-details-inner' },
                    h('span', { className: 'af-entry-question' }, anchor.question),
                    h('span', { className: 'af-entry-meta' }, time)))),
              h('span', { className: 'af-entry-open', 'aria-hidden': true }, translate('directoryOpen') + ' →')),
              children.length === 0 ? null : h('ol', { className: 'af-tree-children' },
                ...children.map(renderEntry)))
          }

          let body
          if (session === undefined || (session.loading === true && session.loaded !== true)) {
            body = h('div', { className: 'af-directory-state', role: 'status' }, translate('directoryLoading'))
          } else if (session.error != null && session.loaded !== true) {
            body = h('div', { className: 'af-directory-state', role: 'alert' },
              h('strong', null, translate('dbFailed')),
              h('div', { title: session.error }, session.error),
              h('button', {
                type: 'button', className: 'af-btn af-btn-primary',
                onClick: () => { void store.ensureConversation(sessionId, true) },
              }, translate('retry')))
          } else if (anchors.length === 0) {
            body = h('div', { className: 'af-directory-state' },
              h('strong', null, translate('directoryEmptyTitle')),
              h('div', null, translate('directoryEmptyHint')))
          } else {
            body = h('ol', { className: 'af-directory-list' },
              ...(tree.children.get(null) ?? []).map(renderEntry))
          }

          return h(Fragment, null,
            h('style', { dangerouslySetInnerHTML: { __html: CSS_TEXT } }),
            h('section', { className: 'af-directory', 'aria-label': translate('directoryTitle') },
              h('div', { className: 'af-directory-inner' },
                h('div', { className: 'af-directory-head' },
                  h('h1', { className: 'af-directory-title' }, translate('directoryTitle')),
                  h('p', { className: 'af-directory-count' },
                    anchors.length + ' ' + translate('directoryCountUnit'))),
                h('p', { className: 'af-directory-hint' }, translate('directoryHint')),
                body)))
        }

        function OverlayLayer({ sessionId, useDocumentPortal, t: translate }) {
          const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
          const Portal = useDocumentPortal()
          const context = selectionContextFor(snapshot, sessionId)
          const mainSessionId = context?.mainSessionId ?? null
          const isMain = context?.isMain === true
          // A nested branch is an ordinary DSH session and may also be shown
          // as a main conversation after opening it from the sidebar. Choose
          // the DOM occurrence by what is really mounted, not by anchor depth.
          const variant = mainConversationRoot(sessionId) !== null ? 'main' : 'embedded'
          const allAnchors = mainSessionId === null
            ? EMPTY_ANCHORS
            : (snapshot.sessions[mainSessionId]?.anchors ?? EMPTY_ANCHORS)
          const anchors = useMemo(
            () => allAnchors.filter(anchor => (anchor.sourceSessionId ?? anchor.mainSessionId) === sessionId),
            [allAnchors, sessionId],
          )
          const tree = useMemo(() => buildAnchorTree(allAnchors), [allAnchors])
          const draft = snapshot.drafts[sessionId]
          const [positions, setPositions] = useState({})
          const [activeId, setActiveId] = useState(null)
          const [layoutTick, setLayoutTick] = useState(0)
          const rootPresentRef = useRef(false)
          const highlightName = highlightNameFor(sessionId)
          const cssText = CSS_TEXT.replace('::highlight(af-anchor)', '::highlight(' + highlightName + ')')

          useEffect(() => {
            setActiveId(null)
            if (context === null || isMain) {
              void store.ensureConversation(sessionId)
            }
          }, [sessionId, isMain, context === null])

          // The overlay lives beside the composer while the main Chat view can
          // be swapped for another top-level view (such as our directory).
          // Track whether that view is currently mounted so markers disappear
          // in the directory and are restored when Chat returns.
          useEffect(() => {
            if (anchors.length === 0) {
              rootPresentRef.current = false
              return undefined
            }
            const check = () => {
              const present = conversationRoot(sessionId, variant) !== null
              if (present !== rootPresentRef.current) {
                rootPresentRef.current = present
                setLayoutTick(value => value + 1)
              }
            }
            check()
            const timer = window.setInterval(check, 250)
            return () => { window.clearInterval(timer) }
          }, [anchors.length, sessionId, variant])

          useLayoutEffect(() => {
            let disposed = false
            let frame = 0
            let retry = 0
            const root = conversationRoot(sessionId, variant)
            if (root === null || anchors.length === 0) {
              clearHighlights(highlightName)
              setPositions(previous => (Object.keys(previous).length === 0 ? previous : {}))
              return () => { disposed = true }
            }
            const recompute = () => {
              if (disposed) return
              const next = {}
              const ranges = []
              const column = root.querySelector('[data-chat-flow]')
              const scrollport = root.querySelector('[data-conversation-scroll]')
              const columnRect = column?.getBoundingClientRect()
              const scrollRect = scrollport?.getBoundingClientRect()
              const viewTop = scrollRect === undefined ? 0 : Math.max(0, scrollRect.top)
              const viewBottom = scrollRect === undefined ? window.innerHeight : Math.min(window.innerHeight, scrollRect.bottom)
              const viewLeft = scrollRect === undefined ? 0 : Math.max(0, scrollRect.left)
              const viewRight = scrollRect === undefined ? window.innerWidth : Math.min(window.innerWidth, scrollRect.right)
              const candidates = []
              for (const anchor of anchors) {
                const located = locateAnchor(anchor, root)
                if (located === null) continue
                ranges.push(located.range)
                const rect = located.rect
                if (rect === undefined || rect.width <= 0 || rect.height <= 0) continue
                // The scrollport already sits below the header and above the
                // composer. Hide a badge while its line is clipped by either
                // edge rather than pinning it over host chrome.
                if (rect.top < viewTop || rect.bottom > viewBottom) continue
                // Keep the badge in the transcript's right gutter. Drawing it
                // directly after the last selected character would cover the
                // following words because the marker is an overlay, not inline.
                let left = Math.min(window.innerWidth - 26, rect.right + 6)
                if (columnRect !== undefined && scrollRect !== undefined
                  && columnRect.width > 0 && scrollRect.width > 0) {
                  left = Math.min(viewRight - 26, columnRect.right + 6)
                }
                left = Math.max(viewLeft + 4, left)
                candidates.push({
                  id: anchor.id,
                  label: tree.labels.get(anchor.id) ?? markerNumber(anchor.number),
                  left,
                  top: Math.round(rect.top + Math.max(0, (rect.height - 19) / 2)),
                })
              }
              // Resolve collisions after every natural line position is known:
              // a stacked glyph must not land on top of another anchor's
              // naturally aligned glyph on the following line.
              candidates.sort((left, right) => left.top - right.top || left.label.localeCompare(right.label))
              const placed = []
              for (const candidate of candidates) {
                let top = Math.max(4, candidate.top)
                let shifted = true
                while (shifted) {
                  shifted = false
                  for (const other of placed) {
                    if (Math.abs(candidate.left - other.left) < 24 && Math.abs(top - other.top) < 22) {
                      top = other.top + 22
                      shifted = true
                    }
                  }
                }
                top = Math.min(viewBottom - 24, Math.max(viewTop + 4, top))
                placed.push({ left: candidate.left, top })
                next[candidate.id] = { left: candidate.left + 'px', top: top + 'px' }
              }
              applyHighlights(highlightName, ranges)
              setPositions(previous => (samePositions(previous, next) ? previous : next))
            }
            const schedule = () => {
              if (disposed) return
              if (frame !== 0) cancelAnimationFrame(frame)
              frame = requestAnimationFrame(recompute)
            }
            schedule()
            retry = window.setTimeout(schedule, 140)
            const observer = new MutationObserver(schedule)
            observer.observe(root, {
              subtree: true, childList: true, characterData: true, attributes: true,
              attributeFilter: [
                'data-chat-node-key', 'data-chat-turn', 'data-chat-flow-kind', 'data-streaming',
                'hidden', 'style', 'class', 'aria-hidden', 'data-turn-process-hidden', 'open',
              ],
            })
            const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null
            resizeObserver?.observe(root)
            const column = root.querySelector('[data-chat-flow]')
            if (column !== null) resizeObserver?.observe(column)
            window.addEventListener('scroll', schedule, true)
            window.addEventListener('resize', schedule)
            return () => {
              disposed = true
              if (frame !== 0) cancelAnimationFrame(frame)
              window.clearTimeout(retry)
              observer.disconnect()
              resizeObserver?.disconnect()
              window.removeEventListener('scroll', schedule, true)
              window.removeEventListener('resize', schedule)
              clearHighlights(highlightName)
            }
          }, [anchors, sessionId, highlightName, layoutTick, variant, tree])

          const openBranch = (anchor) => {
            setActiveId(anchor.id)
            ctx.sidebarRight.openResource(branchAddress(anchor.branchSessionId), {
              kind: 'anchoredbranch',
              destination: 'sidebar',
            })
          }

          return h(Fragment, null,
            h(Portal, null,
              h('style', { key: 'styles', dangerouslySetInnerHTML: { __html: cssText } }),
              ...anchors.map(anchor => {
                const position = positions[anchor.id]
                if (position === undefined) return null
                const label = tree.labels.get(anchor.id) ?? markerNumber(anchor.number)
                return h('button', {
                  key: 'marker-' + anchor.id,
                  type: 'button',
                  className: 'af-marker' + (activeId === anchor.id ? ' is-active' : ''),
                  style: position,
                  title: translate('openBranch') + ' ' + label + ': ' + normalize(anchor.quote),
                  'aria-label': translate('openBranch') + ' ' + label + ': ' + truncate(normalize(anchor.quote), 90),
                  onClick: () => { openBranch(anchor) },
                }, label)
              }),
              draft === undefined ? null : h(DraftPopover, {
                key: 'draft',
                sessionId,
                draft,
                anchorRect: draft.anchorRect,
                t: translate,
              }),
            ),
          )
        }

        ctx.effect(() => ctx.resources.register({
          protocol: 'anchoredbranch',
          async *open(resourceAddress, { signal }) {
            const branchSessionId = parseBranchAddress(resourceAddress)
            if (branchSessionId === null) throw new Error(`anchored-followups: invalid branch address "${resourceAddress}"`)
            if (signal.aborted) return
            const reference = ctx.sessions.retain(branchSessionId, {
              source: 'anchoredBranch',
              facets: { conversation: true },
              signal,
            })
            try {
              yield { ok: true, value: { reference } }
              await new Promise((resolve) => {
                if (signal.aborted) resolve()
                else signal.addEventListener('abort', resolve, { once: true })
              })
            } finally {
              reference.release()
            }
          },
        }), 'anchored-followups: branch resource')

        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: TAB_ID,
          kind: 'anchoredbranch',
          patterns: [RESOURCE_PREFIX + '**'],
          priority: 'extension',
          canOpen: address => parseBranchAddress(address) !== null,
          title: (address) => {
            const branchSessionId = parseBranchAddress(address)
            if (branchSessionId !== null) {
              for (const session of Object.values(store.getSnapshot().sessions)) {
                const anchors = session.anchors ?? []
                const anchor = anchors.find(item => item.branchSessionId === branchSessionId)
                if (anchor !== undefined) {
                  const label = buildAnchorTree(anchors).labels.get(anchor.id) ?? markerNumber(anchor.number)
                  return t('branchTitlePrefix') + ' ' + label
                    + ' · ' + truncate(normalize(anchor.quote), 28)
                }
              }
            }
            return t('indexLabel')
          },
        }), 'anchored-followups: branch tab type')

        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: TAB_ID,
          locale: NS,
          children: {
            'anchored.branch.conversation': { kind: 'single', scope: 'session' },
          },
        }, AnchoredChatTab))

        ctx.slots.inject('anchored.branch.conversation', () => ctx.slots.register({
          name: 'anchored.branch.conversation',
          locale: NS,
        }, AnchoredConversationPanel))

        ctx.slots.inject('conversation.view', () => ctx.slots.register({
          name: 'conversation.view',
          id: 'anchored-followups',
          order: 5,
          label: () => t('indexLabel'),
          locale: NS,
        }, FollowupDirectoryView))

        ctx.slots.inject('conversation.chat.selection-actions', () => ctx.slots.register({
          name: 'conversation.chat.selection-actions',
          id: 'anchored-followup',
          order: 20,
          locale: NS,
        }, SelectionAction))

        ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
          name: 'conversation.input.dock',
          id: 'anchored-followup-overlay',
          order: 20,
          locale: NS,
        }, OverlayLayer))
      },
    }
  },
})
