#!/usr/bin/env bash
set -e

echo "=== [1/4] Memasang dependensi sistem di Omarchy Linux (Arch) ==="
sudo pacman -S --needed --noconfirm mosquitto nodejs npm jq curl

echo "=== [2/4] Konfigurasi & jalankan Broker MQTT Mosquitto (port 1883) ==="
sudo mkdir -p /etc/mosquitto/conf.d
sudo cp ./mosquitto/kelana.conf /etc/mosquitto/conf.d/kelana.conf
if ! grep -q "include_dir /etc/mosquitto/conf.d" /etc/mosquitto/mosquitto.conf; then
  echo "include_dir /etc/mosquitto/conf.d" | sudo tee -a /etc/mosquitto/mosquitto.conf >/dev/null
fi
sudo systemctl enable --now mosquitto
sudo systemctl restart mosquitto

echo "=== [3/4] Menyiapkan direktori runtime /opt/kelana & Node-RED ==="
sudo mkdir -p /opt/kelana/server/node-red/public /opt/kelana/tools/simulator
sudo cp -r ./server/node-red/public/* /opt/kelana/server/node-red/public/
sudo cp ./server/node-red/flows.json /opt/kelana/server/node-red/flows.json
sudo cp -r ./tools/simulator/* /opt/kelana/tools/simulator/ 2>/dev/null || true
sudo chmod +x /opt/kelana/tools/simulator/*.sh 2>/dev/null || true
sudo chown -R $USER:$USER /opt/kelana

cd /opt/kelana/server/node-red
if [ ! -f package.json ]; then
  npm init -y >/dev/null
fi
npm install --no-audit --no-fund node-red node-red-contrib-influxdb

cat << 'SETTINGS' > /opt/kelana/server/node-red/settings.js
module.exports = {
  uiPort: process.env.PORT || 1880,
  httpStatic: '/opt/kelana/server/node-red/public',
  httpNodeRoot: '/',
  flowFile: 'flows.json',
  userDir: '/opt/kelana/server/node-red',
  functionGlobalContext: {}
};
SETTINGS

echo "=== [4/4] Membuat service systemd kelana-nodered ==="
sudo tee /etc/systemd/system/kelana-nodered.service >/dev/null << SERVICE
[Unit]
Description=KELANA Node-RED Orchestrator & Local Web Portal
After=network.target mosquitto.service

[Service]
Type=simple
User=$USER
WorkingDirectory=/opt/kelana/server/node-red
ExecStart=/usr/bin/npx node-red -s /opt/kelana/server/node-red/settings.js
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
SERVICE

sudo systemctl daemon-reload
sudo systemctl enable --now kelana-nodered
sudo systemctl restart kelana-nodered

echo ""
echo "DEPLOY LOKAL OMARCHY SELESAI!"
echo "- Dashboard Web : http://localhost:1880/"
echo "- Broker MQTT   : $(hostname -I | awk '{print $1}'):1883"
