/* 원삼 상담·의향서 폼 → 등록 대장 저장 (WS-1222-PREREG)
 * 대상: consult-form(skwonsam) · pre-interest-form · corporate-interest-form · corporate-request-form(main)
 * 폼의 입력 항목(name)은 그대로 읽는다. 기존 전송(FormSubmit·Tally 이동)보다 먼저 받아 처리한다. */
(function () {
  "use strict";
  var ENDPOINT = "https://jzmktahlrwtrtejjflrw.supabase.co/functions/v1/wonsam-prereg-submit";
  var KIND = { "consult-form": "consult", "pre-interest-form": "pre_interest", "corporate-interest-form": "corporate_interest", "corporate-request-form": "corporate_request" };
  var FAIL = "지금은 온라인 접수를 처리하지 못했습니다. 분양문의 1833-3872로 연락 주시면 바로 도와드리겠습니다.";
  var MSG = { name: "이름을 확인해 주세요.", phone: "연락처를 확인해 주세요.", company: "기업명을 확인해 주세요.", email: "이메일 형식을 확인해 주세요.", consent_privacy: "개인정보 수집·이용에 동의해 주세요." };
  var FIELD = { name: ["name", "이름", "담당자명"], phone: ["phone", "전화번호"], company: ["기업명"], email: ["이메일"], consent_privacy: ["privacy", "개인정보동의"] };

  function el(form, names) {
    for (var i = 0; i < names.length; i++) { var e = form.querySelector('[name="' + names[i] + '"]'); if (e) return e; }
    return null;
  }
  function val(form, names) {
    var e = el(form, names);
    if (!e) return "";
    if (e.tagName === "SELECT") return e.selectedIndex > 0 || e.value ? String((e.options[e.selectedIndex] || {}).text || "").trim() : "";
    return String(e.value || "").trim();
  }
  function status(form, message, isError) {
    var box = form.querySelector("[data-lead-status]");
    if (!box) {
      box = document.createElement("p");
      box.setAttribute("data-lead-status", "");
      box.className = "prereg-status";
      form.appendChild(box);
    }
    box.setAttribute("role", isError ? "alert" : "status");
    box.classList.toggle("is-error", Boolean(isError));
    box.textContent = message;
    box.hidden = !message;
  }
  function utm() {
    var p = new URLSearchParams(window.location.search), o = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) { if (p.get(k)) o[k] = p.get(k).slice(0, 120); });
    return o;
  }
  function track(name, params) { window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: name, page_path: window.location.pathname }, params)); }
  function post(body, retry) {
    var c = window.AbortController ? new AbortController() : null;
    var t = c ? window.setTimeout(function () { c.abort(); }, 12000) : null;
    return fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: body, signal: c ? c.signal : undefined })
      .then(function (r) { if (r.status >= 500) throw new Error("server"); return r.json(); })
      .then(function (j) { if (t) window.clearTimeout(t); return j || {}; }, function (e) { if (t) window.clearTimeout(t); if (retry > 0) return post(body, retry - 1); throw e; });
  }

  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || !Object.prototype.hasOwnProperty.call(KIND, form.id)) return;
    event.preventDefault();
    event.stopPropagation(); // 폼에 걸린 예전 전송(Tally 이동)이 실행되지 않게 한다
    var kind = KIND[form.id], consent = el(form, FIELD.consent_privacy);
    var data = {
      kind: kind, site: kind === "consult" ? "skwonsam" : "firstone",
      name: val(form, FIELD.name), company: val(form, FIELD.company), phone: val(form, FIELD.phone).replace(/\D/g, ""), email: val(form, FIELD.email),
      interest: val(form, ["interest", "관심유형", "검토목적", "요청목적"]), message: val(form, ["message", "문의메모", "필요자료_메모"]),
      consent_privacy: Boolean(consent && consent.checked), consent_version: "WS-1222-PREREG",
      page: window.location.pathname, referrer: (document.referrer || "").split("?")[0].slice(0, 300), utm: utm(),
    };
    function bad(key) { status(form, MSG[key], true); var e = el(form, FIELD[key]); if (e) e.focus(); }
    if (kind !== "consult" && !data.company && kind !== "pre_interest") return bad("company");
    if (data.name.length < 2 && kind !== "corporate_request") return bad("name");
    if (!/^0\d{8,10}$/.test(data.phone)) return bad("phone");
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return bad("email");
    if (!data.consent_privacy) return bad("consent_privacy");

    var button = form.querySelector('button[type="submit"]'), label = button.textContent;
    button.disabled = true; button.textContent = "접수 중…"; status(form, "", false);
    post(JSON.stringify(data), 1).then(function (r) {
      if (r.ok === true && r.receipt_no) {
        form.reset();
        status(form, "접수되었습니다. 접수번호 " + r.receipt_no + " · 담당자가 확인 후 연락드리겠습니다.", false);
        track("lead_form_complete", { form_type: kind });
      } else if (MSG[r.reason]) bad(r.reason);
      else status(form, FAIL, true);
    }).catch(function () { status(form, FAIL, true); }).then(function () { button.disabled = false; button.textContent = label; });
  }, true);
})();
