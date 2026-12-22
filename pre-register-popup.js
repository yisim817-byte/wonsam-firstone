/* 사전고객등록 팝업. 홈은 열 때마다, 다른 페이지는 이번 방문에서 아직 못 봤을 때만 뜬다. "오늘 하루 보지 않기"는 이 브라우저에만 저장된다. */
(function () {
  "use strict";

  var KEY = "prereg-popup-hide-until";
  var SEEN = "prereg-popup-seen";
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
      '<div class="ws-pop__body">' +
      '<span class="ws-pop__brand" aria-hidden="true">FIRST ONE</span>' +
      '<span class="ws-pop__brand-ko">원삼 센트레빌 퍼스트원(가칭)</span>' +
      '<h2 id="ws-pop-t">사전고객등록 안내</h2>' +
      '<div class="ws-pop__visual"><small>PRE-OPEN EVENT</small><strong>30만원</strong><span>사전고객등록 후 계약 시 상품권 증정</span></div>' +
      '<p class="ws-pop__lead">조만간 오픈 예정</p>' +
      '<p class="ws-pop__tiny">오픈 일정이 정해지는 대로 먼저 안내드립니다</p>' +
      "<hr>" +
      '<p class="ws-pop__sub">개인 · 법인 모두 등록 가능</p>' +
      '<p class="ws-pop__text">상품권은 등록만으로는 지급되지 않으며<br>사전고객등록 후 계약하신 고객께 드립니다.<br>사전고객등록은 청약 · 계약 신청이 아닙니다.<br>문의 1833-3872</p>' +
      "</div>" +
      '<div class="ws-pop__foot"><button type="button" data-pop-today>오늘 하루 보지 않기</button>' +
      '<a class="ws-pop__go" href="/pre-register.html" data-pop-cta>사전고객 등록하기</a></div>' +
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
    try {
      window.sessionStorage.setItem(SEEN, "1");
    } catch (e) {}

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
      if (!/^\/(index\.html)?$/.test(window.location.pathname) && window.sessionStorage.getItem(SEEN)) return;
    } catch (e) {}
    if (/[?&]nopopup\b/.test(window.location.search)) return;
    open();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
