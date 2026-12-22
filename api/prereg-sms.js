// 등록 완료 문자는 서버(wonsam-prereg-submit)가 보낸다. 브라우저에서 부르던 이 주소는 닫았다. (WS-1222-PREREG)
module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.status(410).json({ ok: false, reason: "closed" });
};
