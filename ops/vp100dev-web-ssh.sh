#!/usr/bin/env bash
# vp100dev: tarayıcıdan terminal (ttyd) + VP100 PLC arayüzü, Tailscale Funnel ile her yerden erişim.
#
# Sonuç: https://<makine>.<tailnet>.ts.net        →  vp kullanıcısıyla bash (tmux)
#        https://<makine>.<tailnet>.ts.net:8443   →  VP100 Studio (runtime web arayüzü, 127.0.0.1:8080)
#
# Güvenlik:
#   - Funnel adresi İNTERNETE AÇIKTIR (telefonda Tailscale gerekmez). *.ts.net adresleri
#     sertifika kayıtlarında (Certificate Transparency) herkese görünür; adresin gizli kalacağına güvenme.
#   - Bu yüzden iki servis de Caddy arkasında kullanıcı adı + şifre (HTTP Basic Auth) ister:
#       Funnel :443  → Caddy 127.0.0.1:8082 → ttyd 127.0.0.1:7681
#       Funnel :8443 → Caddy 127.0.0.1:8081 → VPRuntime 127.0.0.1:VP_PORT
#   - iOS Safari WebSocket isteğinde Basic Auth göndermez. Bu yüzden şifreyle girişten sonra Caddy
#     HttpOnly/Secure bir oturum çerezi (vpauth) verir; /ws ve /token yalnızca bu çerezle açılır.
#   - Şifre ve çerez anahtarı ilk kurulumda rastgele üretilir, /etc/vp100dev-web/web.env (root, 600)
#     içinde durur; ttyd'nin komut satırına veya ortamına girmez. Yeniden çalıştırmak şifreyi değiştirmez.
#     Yeni şifre (eski çerezler de geçersiz olur): sudo rm /etc/vp100dev-web/web.env && bash vp100dev-web-ssh.sh
#   - ttyd ve Caddy sadece 127.0.0.1'i dinler; dışarıya yalnızca Tailscale üzerinden çıkılır.
#   - Sadece Tailscale ağına açmak için: FUNNEL=0 bash vp100dev-web-ssh.sh
#
# Kullanım (vp100dev üzerinde, vp kullanıcısıyla):
#   curl -fsSLO https://raw.githubusercontent.com/nicewo/mygultekin-site/main/ops/vp100dev-web-ssh.sh
#   bash vp100dev-web-ssh.sh
set -euo pipefail

PORT=7681                    # ttyd (yalnızca lo, şifresiz; sadece Caddy erişir)
TERM_PROXY_PORT=8082         # Caddy → ttyd (şifreli)
PROXY_PORT=8081              # Caddy → VPRuntime (şifreli)
VP_PORT="${VP_PORT:-8080}"   # VPRuntime --port (deploy/systemd/vp100.service varsayılanı)
FUNNEL="${FUNNEL:-1}"        # 1 = internetten erişim (Funnel), 0 = sadece Tailscale ağı (serve)
ENV_DIR=/etc/vp100dev-web
ENV_FILE=$ENV_DIR/web.env
RUN_USER="${SUDO_USER:-$USER}"
RUN_HOME="$(getent passwd "$RUN_USER" | cut -d: -f6)"

if [[ "$RUN_USER" == "root" ]]; then
  echo "Bu betiği root değil, normal kullanıcıyla (vp) çalıştır." >&2
  exit 1
fi

echo "==> 1/6 Paketler (ttyd, tmux, caddy)"
sudo apt-get update -qq
sudo apt-get install -y -qq ttyd tmux curl jq openssl caddy

echo "==> 2/6 Giriş bilgileri ($ENV_FILE)"
NEW_PASS=0
if ! sudo test -f "$ENV_FILE"; then
  NEW_USER="$RUN_USER"
  NEW_SECRET="$(openssl rand -base64 32 | tr -dc 'A-Za-z0-9' | head -c 20)"
  NEW_COOKIE="$(openssl rand -hex 32)"
  sudo install -d -m 700 -o root -g root "$ENV_DIR"
  printf 'WEB_USER=%s\nWEB_PASS=%s\nWEB_COOKIE=%s\n' "$NEW_USER" "$NEW_SECRET" "$NEW_COOKIE" | sudo tee "$ENV_FILE" >/dev/null
  sudo chmod 600 "$ENV_FILE"
  NEW_PASS=1
fi
if ! sudo grep -q '^WEB_COOKIE=' "$ENV_FILE"; then   # eski kurulumdan kalan dosya
  echo "WEB_COOKIE=$(openssl rand -hex 32)" | sudo tee -a "$ENV_FILE" >/dev/null
fi
WEB_USER="$(sudo sed -n 's/^WEB_USER=//p' "$ENV_FILE")"
WEB_PASS="$(sudo sed -n 's/^WEB_PASS=//p' "$ENV_FILE")"
WEB_COOKIE="$(sudo sed -n 's/^WEB_COOKIE=//p' "$ENV_FILE")"

echo "==> 3/6 ttyd servisi ($RUN_USER, sadece 127.0.0.1:$PORT; koruma Caddy'de)"
sudo tee /etc/systemd/system/ttyd.service >/dev/null <<UNIT
[Unit]
Description=ttyd web terminal for $RUN_USER
After=network-online.target
Wants=network-online.target

[Service]
User=$RUN_USER
WorkingDirectory=$RUN_HOME
Environment=TERM=xterm-256color
# -i lo: sadece yerel arayüz (dışarıdan yalnızca şifreli Caddy üzerinden). -W: yazılabilir terminal.
# tmux: sekme kapansa da oturum ve çalışan komutlar kaybolmaz.
ExecStart=/usr/bin/ttyd -i lo -p $PORT -W -t titleFixed=vp100dev -t fontSize=15 -t disableLeaveAlert=true tmux new -A -s web
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable ttyd >/dev/null
sudo systemctl restart ttyd
sleep 1
if ! curl -fsS -o /dev/null "http://127.0.0.1:$PORT"; then
  echo "ttyd yanıt vermiyor: sudo journalctl -u ttyd -n 50" >&2
  exit 1
fi

echo "==> 4/6 Caddy: şifreli proxy (terminal :$TERM_PROXY_PORT, PLC :$PROXY_PORT)"
HASH="$(caddy hash-password --plaintext "$WEB_PASS")"
# Her site: /ws ve /token çerezle (iOS WebSocket Basic Auth göndermez), geri kalan her şey Basic Auth.
# route: yazılış sırasını korur → Set-Cookie yalnızca başarılı şifre kontrolünden SONRA eklenir.
site() {
  cat <<SITE
:$1 {
    bind 127.0.0.1
    @session {
        path /ws /ws/* /token
        header_regexp Cookie "(^|; *)vpauth=$WEB_COOKIE(;|\$)"
    }
    handle @session {
        reverse_proxy $2
    }
    handle {
        route {
            basicauth {
                $WEB_USER $HASH
            }
            header Set-Cookie "vpauth=$WEB_COOKIE; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=2592000"
            reverse_proxy $2
        }
    }
}
SITE
}
{
  echo "# vp100dev-web-ssh.sh tarafından üretildi. Elle düzenleme bir sonraki kurulumda ezilir."
  echo "{"
  echo "    auto_https off"
  echo "}"
  echo
  site "$TERM_PROXY_PORT" "127.0.0.1:$PORT"
  echo
  site "$PROXY_PORT" "127.0.0.1:$VP_PORT"
} | sudo tee /etc/caddy/Caddyfile >/dev/null
sudo chgrp caddy /etc/caddy/Caddyfile 2>/dev/null || true
sudo chmod 640 /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null
sudo systemctl enable caddy >/dev/null
sudo systemctl restart caddy
sleep 1
for P in "$TERM_PROXY_PORT" "$PROXY_PORT"; do
  for URLPATH in / /ws /token; do
    CODE="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$P$URLPATH" || true)"
    if [[ "$CODE" != "401" ]]; then
      echo "Caddy :$P$URLPATH şifresiz yanıt verdi veya çalışmıyor (HTTP $CODE): sudo journalctl -u caddy -n 50" >&2
      exit 1
    fi
  done
done
CODE="$(curl -s -o /dev/null -w '%{http_code}' -u "$WEB_USER:$WEB_PASS" "http://127.0.0.1:$TERM_PROXY_PORT/" || true)"
if [[ "$CODE" != "200" ]]; then
  echo "Şifreyle terminale ulaşılamadı (HTTP $CODE): sudo journalctl -u caddy -n 50" >&2
  exit 1
fi

echo "==> 5/6 Tailscale"
if ! command -v tailscale >/dev/null; then
  curl -fsSL https://tailscale.com/install.sh | sh
fi
if ! tailscale status >/dev/null 2>&1; then
  echo "Aşağıdaki linki tarayıcıda açıp Tailscale hesabınla giriş yap:"
  sudo tailscale up --hostname=vp100dev
fi

if [[ "$FUNNEL" == "1" ]]; then
  MODE=funnel
  echo "==> 6/6 Tailscale Funnel (internetten erişim, şifreli)"
  echo "    İlk seferde HTTPS/Funnel onayı için link gösterebilir; aç, onayla, betik devam eder."
else
  MODE=serve
  echo "==> 6/6 Tailscale serve (sadece Tailscale ağı)"
  sudo tailscale funnel --https=443 off >/dev/null 2>&1 || true
  sudo tailscale funnel --https=8443 off >/dev/null 2>&1 || true
fi
# Funnel'ın kabul ettiği portlar: 443, 8443, 10000.
sudo tailscale "$MODE" --bg --https=443 "http://127.0.0.1:$TERM_PROXY_PORT"
# Studio WebSocket'i sayfa https ise wss://<aynı host>/ws kullanır; Tailscale ve Caddy WebSocket'i taşır.
sudo tailscale "$MODE" --bg --https=8443 "http://127.0.0.1:$PROXY_PORT"
PLC_UP=1
curl -fsS -o /dev/null --max-time 3 "http://127.0.0.1:$VP_PORT" || PLC_UP=0

DNS="$(tailscale status --json | jq -r '.Self.DNSName' | sed 's/\.$//')"
echo
echo "Hazır. Panel kartlarına yazılacak adresler:"
echo "  Terminal : https://$DNS"
echo "  PLC      : https://$DNS:8443"
echo
echo "Giriş (iki adres için aynı): kullanıcı $WEB_USER"
if [[ "$NEW_PASS" == 1 ]]; then
  echo "  Şifre    : $WEB_PASS"
  echo "  Bu şifreyi şimdi parola yöneticine / tarayıcına kaydet. Panel kartına YAZMA."
else
  echo "  Şifre    : değişmedi (görmek için: sudo cat $ENV_FILE)"
fi
if [[ "$PLC_UP" == 0 ]]; then
  echo
  echo "Uyarı: VPRuntime şu an 127.0.0.1:$VP_PORT'ta yanıt vermiyor. Runtime çalışınca adres kendiliğinden açılır."
  echo "Farklı portta çalışıyorsa: VP_PORT=<port> bash $0"
fi
echo
if [[ "$MODE" == funnel ]]; then
  echo "Funnel açık: adres her cihazdan açılır, Tailscale uygulaması gerekmez (şifre ister)."
  echo "Funnel reddedilirse Tailscale yönetim panelinde (Access controls) bu cihaza 'funnel' yetkisi ver."
else
  echo "Telefon/bilgisayar: Tailscale uygulaması aynı hesapla açık olmalı."
fi
