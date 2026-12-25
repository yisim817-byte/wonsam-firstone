/* 사전고객등록 폼: 일반/법인 전환, 입력 검증, 등록 대장 저장 (WS-1222-PREREG)
 * 대장(DB)에 저장되면 완료 화면을 보여준다. 카톡·메일·고객 문자는 서버가 뒤에서 보낸다. */
(function () {
  "use strict";

  var ENDPOINT = "https://jzmktahlrwtrtejjflrw.supabase.co/functions/v1/wonsam-prereg-submit";
  var CONSENT_VERSION = "WS-1225-CORP";
  var SITE_KEY = { "wonsam-firstone.co.kr": "firstone", "용인원삼.kr": "regional", "skwonsam.site": "skwonsam" };

  var form = document.getElementById("prereg-form");
  if (!form) return;

  var openedAt = Date.now();
  var statusBox = document.getElementById("prereg-status");
  var submitBtn = form.querySelector("button[type=submit]");
  var doneBox = document.getElementById("prereg-done");
  var groups = form.querySelectorAll("[data-prereg-group]");

  function currentType() {
    var checked = form.querySelector("input[name=type]:checked");
    return checked ? checked.value : "personal";
  }

  function syncType() {
    var type = currentType();
    groups.forEach(function (group) {
      var active = group.getAttribute("data-prereg-group") === type;
      group.hidden = !active;
      group.querySelectorAll("input").forEach(function (input) {
        input.disabled = !active;
      });
    });
    clearErrors();
  }

  function onlyDigits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function formatPhone(value) {
    var d = onlyDigits(value).slice(0, 11);
    if (/^02/.test(d)) {
      if (d.length > 9) return d.replace(/^(02)(\d{4})(\d{0,4})$/, "$1-$2-$3");
      if (d.length > 5) return d.replace(/^(02)(\d{3})(\d{0,4})$/, "$1-$2-$3");
      if (d.length > 2) return d.replace(/^(02)(\d{0,4})$/, "$1-$2");
      return d;
    }
    if (d.length > 10) return d.replace(/^(\d{3})(\d{4})(\d{0,4})$/, "$1-$2-$3");
    if (d.length > 6) return d.replace(/^(\d{3})(\d{3})(\d{0,4})$/, "$1-$2-$3");
    if (d.length > 3) return d.replace(/^(\d{3})(\d{0,4})$/, "$1-$2");
    return d;
  }

  function clearErrors() {
    form.querySelectorAll(".prereg-field-error").forEach(function (el) {
      el.textContent = "";
    });
    form.querySelectorAll("[aria-invalid=true]").forEach(function (el) {
      el.removeAttribute("aria-invalid");
    });
    showStatus("");
  }

  function fieldError(name, message) {
    var type = currentType();
    var input = form.querySelector('[data-prereg-group="' + type + '"] [name="' + name + '"]') || form.querySelector('[name="' + name + '"]');
    if (!input) {
      showStatus(message, true);
      return;
    }
    input.setAttribute("aria-invalid", "true");
    var holder = input.closest(".prereg-field, .prereg-consent");
    var slot = holder && holder.querySelector(".prereg-field-error");
    if (slot) slot.textContent = message;
    else showStatus(message, true);
    input.focus();
  }

  function showStatus(message, isError) {
    if (!statusBox) return;
    statusBox.textContent = message || "";
    statusBox.hidden = !message;
    statusBox.classList.toggle("is-error", Boolean(isError));
  }

  function value(name) {
    var type = currentType();
    var input = form.querySelector('[data-prereg-group="' + type + '"] [name="' + name + '"]') || form.querySelector('[name="' + name + '"]');
    return input ? input.value.trim() : "";
  }

  function checked(name) {
    var input = form.querySelector('[name="' + name + '"]');
    return Boolean(input && input.checked);
  }

  function validate(type) {
    var phone = onlyDigits(value("phone"));
    if (type === "personal") {
      if (value("name").length < 2) return ["name", "이름을 입력해 주세요."];
      var birth = onlyDigits(value("birth"));
      if (birth.length !== 8) return ["birth", "생년월일 8자리를 입력해 주세요. 예: 19850315"];
      if (!/^01[016789]\d{7,8}$/.test(phone)) return ["phone", "휴대폰번호를 확인해 주세요. 예: 010-1234-5678"];
    } else {
      if (value("company").length < 2) return ["company", "법인명을 입력해 주세요."];
      if (value("manager").length < 2) return ["manager", "담당자 이름을 입력해 주세요."];
      if (!/^0\d{8,10}$/.test(phone)) return ["phone", "연락처를 확인해 주세요."];
      if (!(Number(onlyDigits(value("count"))) > 0)) return ["count", "필요 개수를 숫자로 입력해 주세요. 예: 10"];
    }
    if (!checked("consentPrivacy")) return ["consentPrivacy", "개인정보 수집·이용에 동의해 주세요."];
    if (!checked("consentNotice")) return ["consentNotice", "오픈 및 분양일정 안내 수신에 동의해 주세요."];
    return null;
  }

  function utmValues() {
    var params = new URLSearchParams(window.location.search);
    var out = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (key) {
      if (params.get(key)) out[key] = params.get(key).slice(0, 120);
    });
    return out;
  }

  function track(name, params) {
    window.dataLayer = window.dataLayer || [];
    var payload = { event: name };
    Object.keys(params || {}).forEach(function (key) {
      payload[key] = params[key];
    });
    window.dataLayer.push(payload);
  }

  form.querySelectorAll("input[name=type]").forEach(function (radio) {
    radio.addEventListener("change", syncType);
  });

  form.querySelectorAll('input[name="phone"]').forEach(function (input) {
    input.addEventListener("input", function () {
      input.value = formatPhone(input.value);
    });
  });

  var birthInput = form.querySelector('input[name="birth"]');
  if (birthInput) {
    birthInput.addEventListener("input", function () {
      birthInput.value = onlyDigits(birthInput.value).slice(0, 8);
    });
  }

  var countInput = form.querySelector('input[name="count"]');
  if (countInput) {
    countInput.addEventListener("input", function () {
      countInput.value = onlyDigits(countInput.value).slice(0, 4);
    });
  }

  var agreeAll = document.getElementById("prereg-agree-all");
  if (agreeAll) {
    agreeAll.addEventListener("change", function () {
      form.querySelectorAll("input[data-prereg-consent]").forEach(function (box) {
        box.checked = agreeAll.checked;
      });
    });
    form.querySelectorAll("input[data-prereg-consent]").forEach(function (box) {
      box.addEventListener("change", function () {
        agreeAll.checked = Array.prototype.every.call(form.querySelectorAll("input[data-prereg-consent]"), function (b) {
          return b.checked;
        });
      });
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearErrors();
    var type = currentType();
    var problem = validate(type);
    if (problem) {
      fieldError(problem[0], problem[1]);
      return;
    }

    var source = form.getAttribute("data-source") || window.location.hostname;
    var payload = {
      kind: type,
      site: SITE_KEY[source] || "",
      name: type === "corporate" ? value("manager") : value("name"),
      company: type === "corporate" ? value("company") : "",
      birth: type === "personal" ? onlyDigits(value("birth")) : "",
      phone: onlyDigits(value("phone")),
      interest: type === "corporate" ? "필요 " + Number(onlyDigits(value("count"))) + "개" : "",
      consent_privacy: checked("consentPrivacy"),
      consent_notice: checked("consentNotice"),
      consent_version: CONSENT_VERSION,
      page: window.location.pathname,
      referrer: (document.referrer || "").split("?")[0].slice(0, 300),
      utm: utmValues(),
      hp: (form.querySelector('[name="website"]') || {}).value || "",
    };

    // 화면 진입 2초 안 제출은 자동 등록으로 본다. 완료로 속이지 않고 다시 누르게 한다.
    if (Date.now() - openedAt < 2000) {
      showStatus("잠시 후 등록 버튼을 다시 눌러 주세요.", true);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.setAttribute("aria-busy", "true");
    var label = submitBtn.textContent;
    submitBtn.textContent = "등록 중…";

    send(payload, 1)
      .then(function (result) {
        if (result.ok === true && result.receipt_no) {
          track("pre_register_complete", { register_type: type, register_repeat: Boolean(result.duplicate) });
          showDone({ receiptNo: result.receipt_no }, type);
          return;
        }
        var hint = REASON[result.reason];
        if (hint) fieldError(hint[0], hint[1]);
        else showStatus(FAIL_TEXT, true);
        track("pre_register_fail", { reason: result.reason || "unknown" });
      })
      .catch(function () {
        showStatus(FAIL_TEXT, true);
        track("pre_register_fail", { reason: "network" });
      })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.removeAttribute("aria-busy");
        submitBtn.textContent = label;
      });
  });

  var FAIL_TEXT = "지금은 온라인 등록을 처리하지 못했습니다. 분양문의 1833-3872로 연락 주시면 바로 등록해 드립니다.";
  var REASON = {
    name: ["name", "이름을 확인해 주세요."],
    birth: ["birth", "생년월일 8자리를 확인해 주세요. 예: 19850315"],
    phone: ["phone", "전화번호를 확인해 주세요."],
    company: ["company", "법인명을 확인해 주세요."],
    consent_privacy: ["consentPrivacy", "개인정보 수집·이용에 동의해 주세요."],
    consent_notice: ["consentNotice", "오픈 및 분양일정 안내 수신에 동의해 주세요."],
  };

  // 연결이 끊기거나 서버가 잠시 멈추면 한 번만 다시 보낸다. 서버가 같은 번호를 한 건으로 묶으므로 중복되지 않는다.
  function send(payload, retry) {
    var controller = window.AbortController ? new AbortController() : null;
    var timer = controller ? window.setTimeout(function () { controller.abort(); }, 12000) : null;
    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined,
    })
      .then(function (res) {
        if (res.status >= 500) throw new Error("server");
        return res.json();
      })
      .then(function (result) {
        if (timer) window.clearTimeout(timer);
        return result || {};
      }, function (error) {
        if (timer) window.clearTimeout(timer);
        if (retry > 0) return send(payload, retry - 1);
        throw error;
      });
  }

  function showDone(result, type) {
    if (!doneBox) return;
    var receipt = doneBox.querySelector("[data-prereg-receipt]");
    if (receipt) receipt.textContent = result.receiptNo || "";
    form.hidden = true;
    doneBox.hidden = false;
    doneBox.focus();
    doneBox.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  syncType();
})();
