// Mobile Concept A presentation controller.
// Reuses the existing sidebar, nav links, action handlers and language switcher;
// this module only manages drawer visibility, focus, scroll lock and mirrored
// disabled state for the mobile-only controls.

const MOBILE_MEDIA_QUERY = "(max-width: 768px)";
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
const BACKGROUND_SELECTORS = [
  ".app-header",
  ".kpi-ribbon",
  ".mobile-quick-actions",
  ".workspace",
  ".summary-panel",
  ".app-footer",
  "#sample-data-banner",
];

function setInert(element, value) {
  if (!element) {
    return;
  }
  if ("inert" in element) {
    element.inert = value;
    return;
  }
  if (value) {
    element.setAttribute("inert", "");
  } else {
    element.removeAttribute("inert");
  }
}

function isFocusableVisible(element, win) {
  if (!element || element.getClientRects().length === 0) {
    return false;
  }
  return win.getComputedStyle(element).visibility !== "hidden";
}

export function initializeMobileNavigation({ root = document } = {}) {
  const doc = root;
  const win = doc.defaultView ?? (typeof window !== "undefined" ? window : null);
  if (!win) {
    return;
  }

  const sidebar = doc.getElementById("workspace-sidebar");
  const toggle = doc.getElementById("mobile-menu-toggle");
  const closeButton = doc.getElementById("mobile-menu-close");
  const backdrop = doc.getElementById("mobile-drawer-backdrop");
  if (!sidebar || !toggle) {
    return;
  }

  const mediaQuery =
    typeof win.matchMedia === "function" ? win.matchMedia(MOBILE_MEDIA_QUERY) : null;
  const backgroundElements = BACKGROUND_SELECTORS.map((selector) =>
    doc.querySelector(selector),
  ).filter(Boolean);

  let isMobile = mediaQuery ? mediaQuery.matches : win.innerWidth <= 768;
  let isOpen = false;
  let previouslyFocused = null;

  function getDrawerFocusable() {
    return [...sidebar.querySelectorAll(FOCUSABLE_SELECTOR)].filter((element) =>
      isFocusableVisible(element, win),
    );
  }

  function renderDrawerState() {
    const drawerOpen = isMobile && isOpen;
    doc.body.classList.toggle("mobile-drawer-open", drawerOpen);
    toggle.setAttribute("aria-expanded", String(drawerOpen));
    if (backdrop) {
      backdrop.hidden = !drawerOpen;
    }
    backgroundElements.forEach((element) => setInert(element, drawerOpen));

    if (!isMobile) {
      setInert(sidebar, false);
      sidebar.removeAttribute("aria-hidden");
      sidebar.removeAttribute("role");
      sidebar.removeAttribute("aria-modal");
    } else if (isOpen) {
      setInert(sidebar, false);
      sidebar.removeAttribute("aria-hidden");
      sidebar.setAttribute("role", "dialog");
      sidebar.setAttribute("aria-modal", "true");
    } else {
      setInert(sidebar, true);
      sidebar.setAttribute("aria-hidden", "true");
      sidebar.removeAttribute("role");
      sidebar.removeAttribute("aria-modal");
    }
  }

  function openDrawer() {
    if (!isMobile || isOpen) {
      return;
    }
    const active = doc.activeElement;
    previouslyFocused =
      active && active !== doc.body && !sidebar.contains(active) ? active : toggle;
    isOpen = true;
    renderDrawerState();
    const firstFocusable = getDrawerFocusable()[0] ?? closeButton;
    firstFocusable?.focus({ preventScroll: true });
  }

  function closeDrawer({ restoreFocus = true } = {}) {
    if (!isOpen) {
      return;
    }
    const focusReturn = previouslyFocused;
    isOpen = false;
    previouslyFocused = null;
    renderDrawerState();

    if (restoreFocus && isMobile) {
      const target =
        focusReturn && doc.contains(focusReturn) && !focusReturn.disabled
          ? focusReturn
          : toggle;
      target?.focus({ preventScroll: true });
    }
  }

  function handleViewportChange() {
    const mobileNow = mediaQuery
      ? mediaQuery.matches
      : win.innerWidth <= 768;
    if (mobileNow === isMobile) {
      if (
        !mobileNow &&
        (isOpen ||
          doc.body.classList.contains("mobile-drawer-open") ||
          backdrop?.hidden === false)
      ) {
        isOpen = false;
        previouslyFocused = null;
        renderDrawerState();
      }
      return;
    }

    if (!mobileNow) {
      isOpen = false;
      previouslyFocused = null;
    }
    isMobile = mobileNow;
    renderDrawerState();
  }

  function mirrorDisabled(sourceId, target) {
    const source = doc.getElementById(sourceId);
    if (!source || !target) {
      return;
    }
    const sync = () => {
      target.disabled = source.disabled;
    };
    sync();
    if (typeof win.MutationObserver === "function") {
      const observer = new win.MutationObserver(sync);
      observer.observe(source, { attributes: true, attributeFilter: ["disabled"] });
    }
  }

  mirrorDisabled("load-sample-data", doc.getElementById("mobile-load-sample-data"));
  mirrorDisabled("reset-form", doc.getElementById("mobile-reset-form"));
  mirrorDisabled("lang-en", doc.getElementById("mobile-lang-en"));
  mirrorDisabled("lang-zh", doc.getElementById("mobile-lang-zh"));

  toggle.addEventListener("click", openDrawer);
  closeButton?.addEventListener("click", () => closeDrawer());
  backdrop?.addEventListener("click", () => closeDrawer());

  doc.querySelectorAll("[data-mobile-forward]").forEach((button) => {
    const source = doc.getElementById(button.dataset.mobileForward);
    if (!source) {
      return;
    }
    button.addEventListener("click", () => {
      if (source.disabled || button.disabled) {
        return;
      }
      source.click();
      closeDrawer();
    });
  });

  // Selecting any in-drawer destination closes the drawer. Defer closing to
  // the next task so the anchor's default fragment navigation runs first and
  // focus can be restored to the toggle after navigation instead of being
  // cleared to the document body.
  sidebar.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
      if (!isOpen) {
        return;
      }
      win.setTimeout(() => {
        if (isOpen) {
          closeDrawer();
        }
      }, 0);
    });
  });

  doc.addEventListener("keydown", (event) => {
    if (!isOpen) {
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      closeDrawer();
      return;
    }
    if (event.key !== "Tab") {
      return;
    }

    const focusables = getDrawerFocusable();
    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = doc.activeElement;

    if (event.shiftKey) {
      if (active === first || !sidebar.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !sidebar.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  });

  if (mediaQuery) {
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleViewportChange);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(handleViewportChange);
    }
  }
  win.addEventListener("resize", handleViewportChange);

  renderDrawerState();
}
