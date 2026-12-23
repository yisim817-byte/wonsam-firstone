/* 사전고객등록 팝업 v3 (WS-1223-RENEWAL). 안내 문구는 v2 와 같고 장식용 영문(FIRST ONE, PRE-OPEN EVENT)만 뺐다. 모양은 이 파일 안에 들어 있어 다른 CSS 가 막혀도 뜬다.
   사진 주소는 사이트마다 다르므로 불러오는 줄에 적는다: <script src="pre-register-popup.js" data-img="/…/official-dusk-m.webp" defer></script> */
(function () {
  "use strict";
  var KEY = "ws-prereg-hide-until-v3", SEEN = "ws-prereg-seen-v3";
  var IMG = (document.currentScript && document.currentScript.getAttribute("data-img")) || "";
  var CSS = ".ws-pop-dim{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;background:rgba(12,15,17,.62)}" +
    ".ws-pop,.ws-pop *{box-sizing:border-box}" +
    ".ws-pop{position:relative;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);width:min(840px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:#fff;color:#15181A;font-family:'Pretendard Variable',Pretendard,-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:-.015em;word-break:keep-all;line-height:1.65}" +
    ".ws-pop:focus{outline:none}.ws-pop p,.ws-pop h2{margin:0}" +
    ".ws-pop__img{min-height:100%;background:#24407A 72% 100%/cover no-repeat;display:flex;align-items:flex-end;padding:20px}.ws-pop__img span{color:#fff;font-size:12px;line-height:1.5}" +
    ".ws-pop__body{padding:48px 40px 32px}" +
    ".ws-pop__name{font-size:15px;font-weight:600}" +
    ".ws-pop h2{margin-top:8px;font-size:32px;line-height:1.3;font-weight:600;letter-spacing:-.045em;color:inherit;font-family:inherit}" +
    ".ws-pop__gift{margin-top:28px;padding:20px 0;border-top:1px solid #15181A;border-bottom:1px solid #D8DAD8}.ws-pop__gift strong{display:block;font-size:52px;line-height:1.1;font-weight:600;letter-spacing:-.055em}.ws-pop__gift span{display:block;margin-top:6px;font-size:16px;font-weight:600}" +
    ".ws-pop__lead{padding-top:20px;font-size:17px;font-weight:600}.ws-pop__text{padding-top:12px;font-size:14px;color:#3A4044}" +
    ".ws-pop .ws-pop__go{display:flex;align-items:center;justify-content:center;height:56px;margin-top:24px;background:#15181A;color:#fff;font-size:16px;font-weight:600;text-decoration:none}.ws-pop .ws-pop__go:hover{background:#34393C}" +
    ".ws-pop button{border:0;background:none;color:inherit;font:inherit;cursor:pointer}" +
    ".ws-pop__today{display:block;width:100%;height:44px;margin-top:8px;font-size:14px!important;text-decoration:underline!important;text-underline-offset:4px}" +
    ".ws-pop__x{position:absolute;top:8px;right:8px;width:48px;height:48px;font-size:28px!important;line-height:1!important}" +
    ".ws-pop a:focus-visible,.ws-pop button:focus-visible{outline:2px solid #8A6631;outline-offset:2px}" +
    "@media (max-width:640px){.ws-pop{grid-template-columns:1fr;width:min(400px,100%)}.ws-pop__img{min-height:0;height:min(22dvh,180px);background-position:60% 78%;padding:12px 24px}.ws-pop__body{padding:24px 24px 12px}.ws-pop h2{font-size:26px;margin-top:4px}.ws-pop__gift{margin-top:16px;padding:14px 0}.ws-pop__gift strong{font-size:42px}.ws-pop__lead{padding-top:14px}.ws-pop__text{padding-top:6px}.ws-pop .ws-pop__go{margin-top:16px}.ws-pop__today{margin-top:4px}.ws-pop__x{color:#fff!important}}";
  function track(n) { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: n, page_path: location.pathname }); }
  function build() {
    if (!document.getElementById("ws-pop-css")) { var s = document.createElement("style"); s.id = "ws-pop-css"; s.textContent = CSS; document.head.appendChild(s); }
    var w = document.createElement("div");
    w.className = "ws-pop-dim"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-labelledby", "ws-pop-t");
    w.innerHTML = '<div class="ws-pop" tabindex="-1"><div class="ws-pop__img"><span>투시도 · 이해를 돕기 위한 예시이며 실제와 다를 수 있습니다</span></div>' +
      '<div class="ws-pop__body"><p class="ws-pop__name">원삼 퍼스트원 오피스텔(분양예정)</p><h2 id="ws-pop-t">사전고객등록 안내</h2>' +
      '<div class="ws-pop__gift"><strong>계약 시 상품권 증정</strong><span>사전고객등록 후 계약하신 고객께 드립니다</span></div>' +
      '<p class="ws-pop__lead">조만간 오픈 예정</p><p class="ws-pop__text">오픈 일정이 정해지는 대로 먼저 안내드립니다<br>개인 · 법인 모두 등록 가능</p><p class="ws-pop__text">상품권은 등록만으로는 지급되지 않으며 사전고객등록 후 계약하신 고객께 드립니다.<br>사전고객등록은 청약 · 계약 신청이 아닙니다.<br>문의 1833-3872</p>' +
      '<a class="ws-pop__go" href="/pre-register.html" data-pop-cta>사전고객 등록하기</a><button class="ws-pop__today" type="button" data-pop-today>오늘 하루 보지 않기</button></div>' +
      '<button class="ws-pop__x" type="button" data-pop-close aria-label="닫기">&times;</button></div>';
    if (IMG) w.querySelector(".ws-pop__img").style.backgroundImage = 'linear-gradient(0deg,rgba(6,12,10,.72),rgba(6,12,10,0) 44%),url("' + IMG + '")';
    return w;
  }
  function open() {
    if (document.querySelector(".ws-pop-dim")) return;
    var pop = build(), last = document.activeElement === document.body ? document.querySelector("[data-popup-open]") : document.activeElement, ov = document.body.style.overflow;
    document.body.appendChild(pop); document.body.style.overflow = "hidden";
    pop.firstChild.focus({ preventScroll: true }); track("pre_register_popup_open");
    try { sessionStorage.setItem(SEEN, "1"); } catch (e) {}
    function close() { document.removeEventListener("keydown", key); pop.remove(); document.body.style.overflow = ov; if (last && last.focus) last.focus({ preventScroll: true }); }
    function key(e) {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab") return;
      var i = pop.querySelectorAll("a[href],button"), a = i[0], z = i[i.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === pop.firstChild)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    document.addEventListener("keydown", key);
    pop.addEventListener("click", function (e) {
      if (e.target === pop || e.target.closest("[data-pop-close]")) close();
      if (e.target.closest("[data-pop-today]")) { try { var d = new Date(); d.setHours(23, 59, 59, 999); localStorage.setItem(KEY, String(d.getTime())); } catch (x) {} close(); }
    });
    pop.querySelector("[data-pop-cta]").addEventListener("click", function () { track("pre_register_popup_click"); });
  }
  function start() {
    document.querySelectorAll("[data-popup-open]").forEach(function (t) { t.addEventListener("click", function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); open(); }); });
    if (/[?&]nopopup\b/.test(location.search)) return;
    try { if (Number(localStorage.getItem(KEY)) > Date.now()) return; if (!/^\/(index\.html)?$/.test(location.pathname) && sessionStorage.getItem(SEEN)) return; } catch (e) {}
    open();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
