/* 원삼 사이트 폼 접수 → 운영자 카카오톡 알림 (2026-12-16)
 * 이메일(FormSubmit) 접수와 별개로, 고객이 폼을 제출하는 순간 카톡 알림을 1건 보낸다.
 * 이메일이 실패하거나 스팸·업데이트 탭으로 가도 카톡은 따로 온다.
 * 기존 폼 동작(검증·이메일·완료 화면)은 건드리지 않는다. 이 파일이 실패해도 고객 접수는 그대로 진행된다.
 * 같은 번호의 반복 제출은 서버에서 10분 단위로 1건으로 묶는다. */
(function () {
  "use strict";
  var ENDPOINT = "https://jzmktahlrwtrtejjflrw.supabase.co/functions/v1/wonsam-kakao/form";
  var FORMS = {
    "prereg-form": "사전고객등록",
    "pre-interest-form": "개인 사전의향서",
    "corporate-interest-form": "기업 의향서",
    "corporate-request-form": "기업자료 요청",
    "consult-form": "상담신청",
  };

  function first(form, names, allowHidden) {
    for (var i = 0; i < names.length; i++) {
      var els = form.querySelectorAll('[name="' + names[i] + '"]');
      for (var j = 0; j < els.length; j++) {
        var el = els[j];
        if (!allowHidden && el.type === "hidden") continue;
        if ((el.type === "radio" || el.type === "checkbox") && !el.checked) continue;
        var v = String(el.value || "").trim();
        if (v) return v;
      }
    }
    return "";
  }

  function selectText(form, names) {
    for (var i = 0; i < names.length; i++) {
      var el = form.querySelector('select[name="' + names[i] + '"]');
      if (el && el.selectedIndex > 0) return String(el.options[el.selectedIndex].text || "").trim();
    }
    return first(form, names, false);
  }

  document.addEventListener(
    "submit",
    function (event) {
      try {
        var form = event.target;
        if (!form || form.tagName !== "FORM" || !Object.prototype.hasOwnProperty.call(FORMS, form.id)) return;
        if (first(form, ["website"], true)) return; // 자동 등록 차단 칸
        var type = first(form, ["type"], false);
        var corporate = type === "corporate";
        var phone = first(form, ["phone", "전화번호", "휴대폰"], false);
        var name = first(form, corporate ? ["manager", "담당자명"] : ["name", "이름", "담당자명", "manager"], false);
        var company = first(form, corporate ? ["company", "기업명"] : ["기업명"], false);
        if (String(phone).replace(/\D/g, "").length < 9 || !(name || company)) return;
        var kind = first(form, ["접수유형"], true) || FORMS[form.id];
        if (form.id === "prereg-form") kind = "사전고객등록 · " + (corporate ? "법인" : "개인");
        var purpose = [selectText(form, ["관심유형", "interest", "검토목적", "요청목적"]), first(form, ["문의메모", "message", "필요자료_메모"], false)]
          .filter(Boolean)
          .join(" / ");
        var body = JSON.stringify({ name: name, phone: phone, company: company, kind: kind, purpose: purpose });
        if (window.fetch) {
          window
            .fetch(ENDPOINT, {
              method: "POST",
              mode: "cors",
              keepalive: true,
              headers: { "Content-Type": "text/plain;charset=UTF-8" },
              body: body,
            })
            .catch(function () {});
        } else if (navigator.sendBeacon) {
          navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "text/plain;charset=UTF-8" }));
        }
      } catch (e) {}
    },
    true
  );
})();
