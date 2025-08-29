/**
 * Accessible Tabs with:
 * - Mouse + keyboard (ArrowLeft/Right, Home, End)
 * - ARIA roles/states
 * - Deep-linking via URL hash (#panel-id)
 */

(function initTabs() {
  /** @type {NodeListOf<HTMLElement>} */
  const tabGroups = document.querySelectorAll('[data-tabs]');

  tabGroups.forEach((group) => {
    const tabs = group.querySelectorAll('[role="tab"]');
    const panels = group.querySelectorAll('[role="tabpanel"]');

    function activateTab(tab, { setFocus = true } = {}) {
      // Deselect all tabs
      tabs.forEach((t) => {
        t.setAttribute('aria-selected', 'false');
        t.setAttribute('tabindex', '-1');
      });

      // Hide all panels
      panels.forEach((p) => p.hidden = true);

      // Select the active tab
      tab.setAttribute('aria-selected', 'true');
      tab.setAttribute('tabindex', '0');
      const panelId = tab.getAttribute('aria-controls');
      const panel = group.querySelector(`#${CSS.escape(panelId)}`);
      if (panel) panel.hidden = false;

      // Update URL hash (without scrolling)
      if (panelId && location.hash.slice(1) !== panelId) {
        history.replaceState(null, '', `#${panelId}`);
      }

      if (setFocus) tab.focus();
    }

    // Click to activate
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => activateTab(tab));
    });

    // Keyboard navigation
    group.querySelector('.tablist')?.addEventListener('keydown', (e) => {
      const current = group.querySelector('[role="tab"][aria-selected="true"]');
      const index = Array.prototype.indexOf.call(tabs, current);

      switch (e.key) {
        case 'ArrowRight': {
          e.preventDefault();
          const next = tabs[(index + 1) % tabs.length];
          activateTab(next);
          break;
        }
        case 'ArrowLeft': {
          e.preventDefault();
          const prev = tabs[(index - 1 + tabs.length) % tabs.length];
          activateTab(prev);
          break;
        }
        case 'Home': {
          e.preventDefault();
          activateTab(tabs[0]);
          break;
        }
        case 'End': {
          e.preventDefault();
          activateTab(tabs[tabs.length - 1]);
          break;
        }
      }
    });

    // If URL hash points to a panel, open its tab on load
    function openFromHash() {
      const id = location.hash.slice(1);
      if (!id) return;
      const targetPanel = group.querySelector(`#${CSS.escape(id)}`);
      if (!targetPanel) return;
      const tabId = targetPanel.getAttribute('aria-labelledby');
      const targetTab = tabId && group.querySelector(`#${CSS.escape(tabId)}`);
      if (targetTab) activateTab(targetTab, { setFocus: false });
    }

    // Initial state
    openFromHash();
    // Update on hash changes (if user navigates via back/forward)
    window.addEventListener('hashchange', openFromHash, { passive: true });
  });
})();