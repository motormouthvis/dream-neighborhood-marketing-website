/* Shared "what is a connector?" popup.
   One dialog for every info button. Click, Enter, and Space open it.
   On a fine pointer, hovering the button opens it too. Escape and a
   click outside close it. Only one button is expanded at a time. */
(function () {
  var TITLE = "What’s a connector?";
  var LEAD =
    "A connector lets AI assistants like ChatGPT, Claude, Grok, Gemini, Copilot and Cursor look up Dream Neighborhood data while you chat.";
  var HOW = "How to use it?";
  var HOW_LEAD = "Talk or text within your AI app";
  var EXAMPLE = "“Ask Dream Neighborhood about the neighborhood I’m in”";
  var WHY =
    "on their own, AI assistants don’t have complete, up-to-date neighborhood data. They often guess, or rely on old or partial information from the web. Dream Neighborhood gives them current, sourced data on schools, walkability (DN Walkability), safety, nearby places and census facts for neighborhoods across the US.";
  var CLOSE =
    "Add it once in your AI app’s settings, and your AI can answer neighborhood questions with real data. Technically, it’s a remote MCP server.";

  var buttons = Array.prototype.slice.call(document.querySelectorAll(".cinfo__btn"));
  if (!buttons.length) return;

  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var pop = document.getElementById("connector-info-pop");
  if (!pop) {
    pop = document.createElement("div");
    pop.id = "connector-info-pop";
    pop.className = "cinfo__pop";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-modal", "false");
    pop.setAttribute("aria-labelledby", "connector-info-title");
    pop.hidden = true;
    pop.tabIndex = -1;

    var title = document.createElement("h2");
    title.id = "connector-info-title";
    title.className = "cinfo__title";
    title.textContent = TITLE;

    var body = document.createElement("div");
    body.id = "connector-info-body";
    body.className = "cinfo__body";

    var lead = document.createElement("p");
    lead.textContent = LEAD;

    var how = document.createElement("h3");
    how.className = "cinfo__heading";
    how.textContent = HOW;

    var howLead = document.createElement("p");
    howLead.className = "cinfo__prompt";
    howLead.textContent = HOW_LEAD;

    var example = document.createElement("blockquote");
    example.className = "cinfo__quote";
    example.textContent = EXAMPLE;

    var why = document.createElement("p");
    var whyLabel = document.createElement("strong");
    whyLabel.textContent = "Why it matters: ";
    why.appendChild(whyLabel);
    why.appendChild(document.createTextNode(WHY));

    var tail = document.createElement("p");
    tail.textContent = CLOSE;

    body.appendChild(lead);
    body.appendChild(how);
    body.appendChild(howLead);
    body.appendChild(example);
    body.appendChild(why);
    body.appendChild(tail);
    pop.appendChild(title);
    pop.appendChild(body);
    document.body.appendChild(pop);
  }

  var current = null;
  var pinned = false;
  var suppressed = null;
  var closeTimer = null;

  function expanded(btn, open) {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function place(btn) {
    var margin = 12;
    var gap = 8;
    var vw = document.documentElement.clientWidth || window.innerWidth;
    var vh = window.innerHeight;
    var width = Math.min(400, Math.max(0, vw - margin * 2));
    pop.style.width = width + "px";
    pop.style.maxHeight = Math.max(80, vh - margin * 2) + "px";

    var rect = btn.getBoundingClientRect();
    var popHeight = pop.offsetHeight;
    var left = rect.left + rect.width / 2 - width / 2;
    if (left < margin) left = margin;
    if (left + width > vw - margin) left = Math.max(margin, vw - margin - width);

    var top = rect.bottom + gap;
    if (top + popHeight > vh - margin) {
      var above = rect.top - gap - popHeight;
      top = above >= margin ? above : margin;
    }
    if (top + popHeight > vh - margin) {
      top = Math.max(margin, vh - margin - Math.min(popHeight, vh - margin * 2));
    }

    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(top) + "px";
  }

  function hidePop(suppressBtn) {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    // Hide can reveal the button under the pointer and fire mouseenter.
    // Suppress that reopen before the popup leaves the screen.
    if (suppressBtn && finePointer) suppressed = suppressBtn;
    buttons.forEach(function (btn) {
      expanded(btn, false);
    });
    pop.classList.remove("is-open");
    pop.hidden = true;
    current = null;
    pinned = false;
  }

  function open(btn, pin) {
    buttons.forEach(function (other) {
      expanded(other, other === btn);
    });
    pop.hidden = false;
    place(btn);
    pop.classList.add("is-open");
    current = btn;
    pinned = !!pin;
    if (pin) {
      suppressed = null;
      pop.focus({ preventScroll: true });
    }
  }

  function scheduleClose(btn) {
    if (closeTimer) window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(function () {
      closeTimer = null;
      if (pinned) return;
      if (current !== btn) return;
      if (pop.matches(":hover") || btn.matches(":hover")) return;
      hidePop();
    }, 140);
  }

  buttons.forEach(function (btn) {
    if (!btn.hasAttribute("aria-expanded")) btn.setAttribute("aria-expanded", "false");

    btn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      // Hover may already be showing this popup. A click still means
      // "open", so the first click pins it. The next click closes it.
      if (current === btn && pinned) {
        hidePop(btn);
        return;
      }
      open(btn, true);
    });

    if (!finePointer) return;

    btn.addEventListener("mouseenter", function () {
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = null;
      }
      if (suppressed === btn) return;
      if (current === btn && pinned) return;
      open(btn, false);
    });

    btn.addEventListener("mouseleave", function () {
      if (suppressed === btn) suppressed = null;
      if (current !== btn || pinned) return;
      scheduleClose(btn);
    });
  });

  pop.addEventListener("mouseenter", function () {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
  });

  pop.addEventListener("mouseleave", function () {
    if (!current || pinned) return;
    scheduleClose(current);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || !current) return;
    var btn = current;
    event.preventDefault();
    hidePop(btn);
    btn.focus({ preventScroll: true });
  });

  document.addEventListener("pointerdown", function (event) {
    if (!current) return;
    var target = event.target;
    if (pop.contains(target)) return;
    if (target.closest && target.closest(".cinfo__btn")) return;
    hidePop();
  });

  document.addEventListener("focusin", function (event) {
    if (!pinned || !current) return;
    var target = event.target;
    if (target === current || target === pop || pop.contains(target)) return;
    hidePop();
  });

  function reposition() {
    if (!current) return;
    var rect = current.getBoundingClientRect();
    var vw = document.documentElement.clientWidth || window.innerWidth;
    if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > vw) {
      hidePop();
      return;
    }
    place(current);
  }

  window.addEventListener("resize", reposition);
  window.addEventListener("scroll", reposition, true);
})();
