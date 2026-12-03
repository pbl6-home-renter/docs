// Template for the P14-01 probe. Copy to sepay.config.local.mjs (gitignored) and fill in.
// How to get each value: README.md, section "Bước 0".
export default {
  // Test Mode API base; tokens created in Test Mode only work here.
  apiBase: "https://userapi-sandbox.sepay.vn",
  // my.sepay.vn (Test Mode) → Cài đặt công ty → API Access → tạo token.
  apiToken: "",
  // my.sepay.vn (Test Mode) → Webhooks → webhook của PoC → Bảo mật → HMAC-SHA256 → Secret Key.
  webhookSecret: "",
};
