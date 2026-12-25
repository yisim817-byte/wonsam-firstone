/* 사전고객등록 팝업 (WS-1225-LUX3). 세 저장소에 같은 내용으로 둔다. 모양은 이 파일 안에 들어 있어 다른 CSS 가 막혀도 뜬다.
   사진 주소는 사이트마다 다르므로 불러오는 줄에 적는다: <script src="pre-register-popup.js" data-img="/…/official-dusk-m.webp" defer></script> */
(function () {
  "use strict";
  var KEY = "ws-prereg-hide-until-v3", SEEN = "ws-prereg-seen-v3";
  var IMG = (document.currentScript && document.currentScript.getAttribute("data-img")) || "";
  var CSS = ".ws-pop-dim{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;background:rgba(6,13,21,.6)}" +
    ".ws-pop,.ws-pop *{box-sizing:border-box}" +
    ".ws-pop{position:relative;width:min(460px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:#fff;color:#0B1622;border-top:4px solid #C9A45C;font-family:'Pretendard Variable',Pretendard,-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:-.015em;word-break:keep-all;line-height:1.6}" +
    ".ws-pop:focus{outline:none}.ws-pop p,.ws-pop h2,.ws-pop ol{margin:0;padding:0}" +
    ".ws-pop__img{height:128px;background:#0B1622 62% 74%/cover no-repeat;display:flex;align-items:flex-end;padding:8px 32px}.ws-pop__img span{color:#fff;font-size:12px;line-height:1.5}" +
    ".ws-pop__body{padding:24px 32px 12px}" +
    ".ws-pop__name{font-size:14px;font-weight:600;color:#3B4757}" +
    ".ws-pop h2{margin-top:2px;font:600 26px/1.4 'Noto Serif KR','Apple SD Gothic Neo',serif;letter-spacing:-.035em;color:inherit}" +
    ".ws-pop .ws-pop__gift{margin:16px -32px 0;padding:18px 32px;background:#C9A45C;color:#0B1622}.ws-pop .ws-pop__gift strong{display:block;font-size:36px;line-height:1.2;font-weight:800;letter-spacing:-.05em}.ws-pop__gift span{display:block;margin-top:6px;font-size:14px;font-weight:600;letter-spacing:-.03em}" +
    ".ws-pop ol{margin-top:16px;list-style:none;counter-reset:s}.ws-pop li{counter-increment:s;display:grid;grid-template-columns:24px 1fr;padding:7px 0;font-size:15px;font-weight:600}.ws-pop li::before{content:counter(s);color:#8A6631}" +
    ".ws-pop__text{padding-top:10px;font-size:13px;color:#3B4757}" +
    ".ws-pop .ws-pop__go{display:flex;align-items:center;justify-content:center;height:54px;margin-top:16px;background:#0B1622;color:#E6CD95;font-size:16px;font-weight:600;text-decoration:none}.ws-pop .ws-pop__go:hover{background:#16273A}" +
    ".ws-pop button{border:0;background:none;color:inherit;font:inherit;cursor:pointer}" +
    ".ws-pop__today{display:block;width:100%;height:44px;font-size:14px!important;text-decoration:underline!important;text-underline-offset:4px}" +
    ".ws-pop__x{position:absolute;top:0;right:0;width:48px;height:48px;font-size:28px!important;line-height:1!important;color:#fff!important}" +
    ".ws-pop a:focus-visible,.ws-pop button:focus-visible{outline:2px solid #8A6631;outline-offset:2px}" +
    "@media (max-width:640px){.ws-pop-dim{place-items:end stretch;padding:0}.ws-pop{width:100%;max-height:70dvh;animation:ws-pop-up .35s cubic-bezier(.2,.7,.2,1)}.ws-pop__img{display:none}.ws-pop__x{color:#0B1622!important}.ws-pop__body{padding:16px 24px 4px}.ws-pop h2{font-size:21px;margin:0}.ws-pop .ws-pop__gift{margin:10px -24px 0;padding:11px 24px}.ws-pop .ws-pop__gift strong{font-size:30px}.ws-pop__gift span{margin-top:2px;font-size:13px}.ws-pop ol{margin-top:8px}.ws-pop li{padding:3px 0;font-size:14px;grid-template-columns:20px 1fr}.ws-pop__text{padding-top:6px;font-size:12px;line-height:1.5}.ws-pop .ws-pop__go{height:48px;margin-top:10px}}@keyframes ws-pop-up{from{transform:translateY(100%)}}@media (prefers-reduced-motion:reduce){.ws-pop{animation:none!important}}";
  function track(n) { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: n, page_path: location.pathname }); }
  function build() {
    if (!document.getElementById("ws-pop-css")) { var s = document.createElement("style"); s.id = "ws-pop-css"; s.textContent = CSS; document.head.appendChild(s); }
    var w = document.createElement("div");
    w.className = "ws-pop-dim"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-labelledby", "ws-pop-t");
    w.innerHTML = '<div class="ws-pop" tabindex="-1"><div class="ws-pop__img"><span>투시도 · 연출 보정 · 이해를 돕기 위한 예시이며 실제와 다를 수 있습니다</span></div>' +
      '<div class="ws-pop__body"><p class="ws-pop__name">원삼 퍼스트원 오피스텔(분양예정)</p><h2 id="ws-pop-t">사전고객등록 안내</h2>' +
      '<div class="ws-pop__gift"><strong>백화점상품권 30만원</strong><span>사전고객등록 → 고유번호 문자 → 오픈 후 계약 시 문자 제시</span></div>' +
      '<ol><li>사전고객등록을 하시면 고유번호가 적힌 문자를 보내드립니다</li><li>오픈 후 계약하실 때 그 문자를 보여 주세요</li><li>백화점상품권 30만원을 드립니다</li></ol>' +
      '<p class="ws-pop__text">상품권은 사전고객등록 후 고유번호 문자를 받고 계약하신 분께 드립니다. 등록만으로는 지급되지 않습니다. 지급 조건과 방법은 계약 때 안내드립니다.<br>사전고객등록은 청약 · 계약 신청이 아닙니다. 문의 1833-3872</p>' +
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
    setTimeout(open, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
