import { loadReport } from '../core/loader.js';
import { getInitialLang, saveLang, t } from '../core/i18n.js';
import { getInitialTheme, applyTheme } from '../core/theme.js';
import { renderHeader, renderFooter } from '../components/shell.js';
import { mountComments } from '../components/comments.js';
import { mountSiteSearch } from '../components/site-search.js';
import { renderHero } from '../components/hero.js';
import { renderPipelineTabs } from '../components/pipeline-tabs.js';
import { renderCausalBridge } from '../components/causal-bridge.js';
import { renderModals, buildSharePlainText, buildLlmRefreshPrompt, copyToClipboard } from '../components/modals.js';
import { renderCausalGraph } from '../visualizers/causal-graph.js';
import { renderRadialXray } from '../visualizers/radial-xray.js';
import { renderComparisonTracks, renderSloganAuditor } from '../visualizers/comparison-tracks.js';
import { renderTrendLedger } from '../visualizers/trend-ledger.js';
import {
  renderRoleVoterSim,
  renderHealthcareCalc,
  renderMultiRoundVoter,
  renderFairShareCalc,
  renderQuiz
} from '../components/simulators.js';

function renderSection(sec, secIdx, state) {
  switch (sec.type) {
    case 'hero': return renderHero(sec, state);
    case 'trend-ledger': return renderTrendLedger(sec, secIdx, state);
    case 'causal-graph': return renderCausalGraph(sec, secIdx, state);
    case 'radial-xray': return renderRadialXray(sec, secIdx, state);
    case 'comparison-tracks': return renderComparisonTracks(sec, state);
    case 'pipeline-tabs': return renderPipelineTabs(sec, secIdx, state);
    case 'slogan-auditor': return renderSloganAuditor(sec, secIdx, state);
    case 'role-voter-sim': return renderRoleVoterSim(sec, secIdx, state);
    case 'healthcare-calc': return renderHealthcareCalc(sec, secIdx, state);
    case 'multi-round-voter': return renderMultiRoundVoter(sec, secIdx, state);
    case 'fair-share-calc': return renderFairShareCalc(sec, secIdx, state);
    case 'quiz': return renderQuiz(sec, secIdx, state);
    case 'causal-bridge': return renderCausalBridge(sec, state);
    default: return '';
  }
}

export async function mountReport(rootEl, reportId) {
  const id = reportId || new URLSearchParams(window.location.search).get('id');
  if (!id) {
    rootEl.innerHTML = `<div class="p-8 text-center font-mono text-sm text-red-600">Missing report id.</div>`;
    return;
  }

  const { registry, ui, sources, report } = await loadReport(id);
  const state = {
    lang: getInitialLang(),
    theme: getInitialTheme(),
    registry,
    ui,
    sources,
    report,
    activeView: report.views?.default || null,
    modal: null,
    sectionState: {}
  };

  applyTheme(state.theme, false);

  rootEl.innerHTML = `
    <div id="header-root" class="sm:sticky sm:top-0 z-40 border-b border-slate-200 dark:border-slate-800">
      <div id="header-inner"></div>
      <div id="search-root"></div>
    </div>
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div id="sections-root" class="space-y-6"></div>
      <div id="comments-root"></div>
    </main>
    <div id="footer-root"></div>
    <div id="modal-root"></div>
  `;

  const headerInner = rootEl.querySelector('#header-inner');
  const searchRoot = rootEl.querySelector('#search-root');
  const sectionsRoot = rootEl.querySelector('#sections-root');
  const commentsRoot = rootEl.querySelector('#comments-root');
  const footerRoot = rootEl.querySelector('#footer-root');
  const modalRoot = rootEl.querySelector('#modal-root');

  const searchCtrl = mountSiteSearch(searchRoot, {
    lang: state.lang,
    ui,
    variant: 'embedded'
  });

  const commentsCtrl = mountComments(commentsRoot, {
    registry,
    ui,
    report,
    term: report.id,
    lang: state.lang,
    theme: state.theme
  });

  function renderAll() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t(report.title, state.lang);

    const sectionsHtml = report.sections
      .map((sec, idx) => `<div data-section-wrapper="${idx}" class="space-y-6">${renderSection(sec, idx, state)}</div>`)
      .join('');

    headerInner.innerHTML = renderHeader(state, { mode: 'report' });
    sectionsRoot.innerHTML = sectionsHtml;
    footerRoot.innerHTML = renderFooter(state);
    modalRoot.innerHTML = renderModals(state);
    searchCtrl.update({ lang: state.lang, ui });
    commentsCtrl.update({ lang: state.lang, theme: state.theme });
  }

  function rerenderSection(secIdx, restoreFocusSelector = null) {
    const wrapper = rootEl.querySelector(`[data-section-wrapper="${secIdx}"]`);
    if (!wrapper) {
      renderAll();
      return;
    }
    wrapper.innerHTML = renderSection(report.sections[secIdx], secIdx, state);
    if (restoreFocusSelector) {
      const el = wrapper.querySelector(restoreFocusSelector);
      if (el) el.focus({ preventScroll: true });
    }
  }

  function rerenderModal() {
    const modalRoot = rootEl.querySelector('#modal-root');
    if (modalRoot) modalRoot.innerHTML = renderModals(state);
  }

  function showToast() {
    const toast = rootEl.querySelector('#modal-toast');
    if (!toast) return;
    toast.style.opacity = '1';
    setTimeout(() => { toast.style.opacity = '0'; }, 2800);
  }

  function getSecState(secIdx) {
    if (!state.sectionState[secIdx]) state.sectionState[secIdx] = {};
    return state.sectionState[secIdx];
  }

  // Click delegation
  rootEl.addEventListener('click', async (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;

    if (action === 'close-modal-backdrop' && e.target !== target) return;

    const secIdx = target.dataset.sec != null ? Number(target.dataset.sec) : null;

    switch (action) {
      case 'toggle-lang':
        state.lang = state.lang === 'en' ? 'zh' : 'en';
        saveLang(state.lang);
        renderAll();
        break;
      case 'toggle-theme':
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme(state.theme, true);
        renderAll();
        break;
      case 'set-view':
        state.activeView = target.dataset.view;
        renderAll();
        break;
      case 'open-share':
        state.modal = 'share';
        rerenderModal();
        break;
      case 'open-data':
        state.modal = 'data';
        rerenderModal();
        break;
      case 'close-modal':
      case 'close-modal-backdrop':
        state.modal = null;
        rerenderModal();
        break;
      case 'copy-share':
        await copyToClipboard(buildSharePlainText(report, state.lang));
        showToast();
        break;
      case 'copy-llm':
        await copyToClipboard(buildLlmRefreshPrompt(report));
        showToast();
        break;
      case 'download-json': {
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${report.id}.json`;
        a.click();
        URL.revokeObjectURL(url);
        break;
      }
      case 'select-node': {
        const st = getSecState(secIdx);
        st.selectedNodeId = target.dataset.node;
        st.focusActive = true;
        rerenderSection(secIdx);
        const panel = rootEl.querySelector(`#inspector-${secIdx}`);
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        break;
      }
      case 'reset-node-focus': {
        const st = getSecState(secIdx);
        st.focusActive = false;
        rerenderSection(secIdx);
        break;
      }
      case 'trend-tab': {
        const st = getSecState(secIdx);
        st.tab = target.dataset.tab;
        rerenderSection(secIdx);
        break;
      }
      case 'pipe-tab': {
        const st = getSecState(secIdx);
        st.tabId = target.dataset.tab;
        rerenderSection(secIdx);
        break;
      }
      case 'select-slogan': {
        const st = getSecState(secIdx);
        st.sloganId = target.dataset.slogan;
        rerenderSection(secIdx);
        break;
      }
      case 'select-role': {
        const sec = report.sections[secIdx];
        const role = sec.resolvedRoles.find(r => r.id === target.dataset.role) || sec.resolvedRoles[0];
        state.sectionState[secIdx] = {
          roleId: role.id,
          income: role.defaultIncome,
          choiceIdx: null
        };
        rerenderSection(secIdx);
        break;
      }
      case 'role-vote': {
        const st = getSecState(secIdx);
        st.choiceIdx = Number(target.dataset.choice);
        rerenderSection(secIdx);
        break;
      }
      case 'hc-plan': {
        const st = getSecState(secIdx);
        st.planId = target.dataset.plan;
        rerenderSection(secIdx);
        break;
      }
      case 'mrv-role': {
        const sec = report.sections[secIdx];
        const role = sec.roles.find(r => r.id === target.dataset.role) || sec.roles[0];
        state.sectionState[secIdx] = {
          roleId: role.id,
          roundIdx: 0,
          pkg: role.basePkg,
          oop: role.baseOop,
          carePct: 34,
          lastFeedback: null
        };
        rerenderSection(secIdx);
        break;
      }
      case 'mrv-reset': {
        const sec = report.sections[secIdx];
        const cur = getSecState(secIdx);
        const role = sec.roles.find(r => r.id === cur.roleId) || sec.roles[0];
        state.sectionState[secIdx] = {
          roleId: role.id,
          roundIdx: 0,
          pkg: role.basePkg,
          oop: role.baseOop,
          carePct: 34,
          lastFeedback: null
        };
        rerenderSection(secIdx);
        break;
      }
      case 'mrv-vote': {
        const sec = report.sections[secIdx];
        const st = getSecState(secIdx);
        const role = sec.roles.find(r => r.id === st.roleId) || sec.roles[0];
        const rIdx = st.roundIdx ?? 0;
        const rd = sec.rounds[rIdx];
        if (!rd) break;
        const ch = rd.choices[Number(target.dataset.choice)];
        st.roleId = role.id;
        st.pkg = Math.max(4000, (st.pkg ?? role.basePkg) + ch.pkgDelta);
        st.oop = Math.max(0, (st.oop ?? role.baseOop) + ch.oopDelta);
        st.carePct = Math.max(10, Math.min(80, (st.carePct ?? 34) + ch.careDelta));
        st.lastFeedback = ch.note;
        st.roundIdx = rIdx + 1;
        rerenderSection(secIdx);
        break;
      }
      case 'quiz-answer': {
        const sec = report.sections[secIdx];
        const st = getSecState(secIdx);
        if (st.answered) break;
        st.idx = st.idx ?? 0;
        st.score = st.score ?? 0;
        const chosen = sec.items[st.idx].options[Number(target.dataset.opt)];
        st.answered = true;
        st.chosenCorrect = Boolean(chosen.correct);
        if (st.chosenCorrect) st.score += 1;
        rerenderSection(secIdx);
        break;
      }
      case 'quiz-next': {
        const st = getSecState(secIdx);
        st.idx = (st.idx ?? 0) + 1;
        st.answered = false;
        rerenderSection(secIdx);
        break;
      }
      case 'quiz-reset': {
        state.sectionState[secIdx] = { idx: 0, score: 0, answered: false, chosenCorrect: false };
        rerenderSection(secIdx);
        break;
      }
    }
  });

  // Slider & dropdown change delegation
  rootEl.addEventListener('input', (e) => {
    const target = e.target;
    const action = target.dataset?.action;
    if (!action) return;
    const secIdx = Number(target.dataset.sec);
    const st = getSecState(secIdx);

    if (action === 'role-income' || action === 'hc-income' || action === 'fs-income') {
      st.income = Number(target.value);
      rerenderSection(secIdx, `input[data-action="${action}"]`);
    }
  });

  rootEl.addEventListener('change', (e) => {
    const target = e.target;
    if (target.dataset?.action === 'switch-report' && target.value) {
      window.location.href = target.value;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.modal) {
      state.modal = null;
      rerenderModal();
    }
  });

  renderAll();
}
