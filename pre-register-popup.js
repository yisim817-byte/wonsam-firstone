/* 사전고객등록 팝업 (홈 화면). "오늘 하루 보지 않기"는 이 브라우저에만 저장된다. */
(function () {
  "use strict";

  var KEY = "prereg-popup-hide-until";
  function track(name) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: name, page_path: window.location.pathname });
  }

  function build() {
    var wrap = document.createElement("div");
    wrap.className = "ws-pop-dim";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "ws-pop-t");
    wrap.innerHTML =
      '<div class="ws-pop">' +
      '<button class="ws-pop__x" type="button" data-pop-close aria-label="닫기">&times;</button>' +
      '<span class="ws-chip">조만간 오픈 예정</span>' +
      '<h2 id="ws-pop-t">오픈 소식,<br>먼저 받으세요.</h2>' +
      "<p>사전고객등록을 하시면 오픈 일정이 정해지는 대로 먼저 안내드립니다.</p>" +
      "<ul><li>개인 · 법인 모두 등록 가능</li><li>청약 · 계약 신청이 아닙니다</li></ul>" +
      '<a class="ws-btn" href="/pre-register.html" data-pop-cta>사전고객 등록하기</a>' +
      '<div class="ws-pop__foot"><button type="button" data-pop-today>오늘 하루 보지 않기</button><span>1833-3872</span></div>' +
      "</div>";
    return wrap;
  }

  function open() {
    if (document.querySelector(".ws-pop-dim")) return;
    var pop = build();
    var lastFocus = document.activeElement === document.body ? document.querySelector("[data-popup-open]") : document.activeElement;
    var prevOverflow = document.body.style.overflow;
    document.body.appendChild(pop);
    document.body.style.overflow = "hidden";
    var cta = pop.querySelector("[data-pop-cta]");
    cta.focus();
    track("pre_register_popup_open");

    function close() {
      document.removeEventListener("keydown", onKey);
      pop.remove();
      document.body.style.overflow = prevOverflow;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function onKey(event) {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab") return;
      var items = pop.querySelectorAll("a[href], button");
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    pop.addEventListener("click", function (event) {
      if (event.target === pop || event.target.closest("[data-pop-close]")) close();
      if (event.target.closest("[data-pop-today]")) {
        try {
          var end = new Date();
          end.setHours(23, 59, 59, 999);
          window.localStorage.setItem(KEY, String(end.getTime()));
        } catch (e) {}
        close();
      }
    });
    cta.addEventListener("click", function () {
      track("pre_register_popup_click");
    });
  }

  function start() {
    document.querySelectorAll("[data-popup-open]").forEach(function (trigger) {
      trigger.addEventListener("click", function (event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open();
      });
    });
    try {
      if (Number(window.localStorage.getItem(KEY)) > Date.now()) return;
    } catch (e) {}
    if (/[?&]nopopup\b/.test(window.location.search)) return;
    open();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
