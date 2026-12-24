# Приглашение на юбилей

Статический сайт на HTML, CSS и JavaScript. Node.js, база данных и серверная сборка не нужны. Production-контейнер использует лёгкий непривилегированный NGINX Alpine образ; нет runtime- и dev-зависимостей. Многоэтапная сборка здесь не нужна, потому что исходники сайта сразу являются готовыми статическими файлами.

## Локальный предпросмотр

Если установлен Node.js, из корня проекта выполните:

```powershell
node preview-server.mjs
```

Откройте `http://127.0.0.1:4173`. Этот простой предпросмотр использует нейтральные данные по умолчанию; полная конфигурация события добавляется Docker при старте.

## Данные приглашения

Данные события заданы в `invitation.js` и включены в статический сайт. Приглашение показывает их гостям; публикация сайта делает сведения доступными посетителям. Docker также включает `invitation.js` в образ. `.env` исключён из Git и Docker build context и может переопределять данные при запуске контейнера. `dist/` и ZIP-пакет добавлены в `.gitignore`.

## Развёртывание на VPS через Docker

Архитектура: Интернет → NGINX reverse proxy на VPS (HTTPS) → `127.0.0.1:8080` → непривилегированный контейнер NGINX → статические файлы. TLS завершается на reverse proxy. Контейнер не публикует порт на внешний интерфейс VPS. Внешний NGINX и Docker-сервис работают на одном сервере.

### 1. Требования

- VPS с Ubuntu Server 22.04 или 24.04, доступом `sudo` и минимум 1 vCPU / 512 MB RAM.
- Домен, A-запись которого указывает на публичный IP VPS. Если используется IPv6, настройте и AAAA-запись.
- Docker Engine с Compose plugin (`docker compose`). Для Ubuntu установите официальный apt-репозиторий и пакеты:

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
sudo tee /etc/apt/sources.list.d/docker.sources >/dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
docker --version
docker compose version
sudo docker run hello-world
```

Полные варианты установки описаны в [официальной инструкции Docker для Ubuntu](https://docs.docker.com/engine/install/ubuntu/).

Добавление пользователя в группу `docker` даёт ему root-equivalent доступ. Для команд ниже безопаснее использовать `sudo`.

### 2. Получить проект на сервере

Подставьте URL репозитория и имя каталога. Нужен Git, установите его командой `sudo apt-get update && sudo apt-get install -y git`.

```bash
git clone https://github.com/6rrw8n7ttv-glitch/papa-50-let.git papa-50-let
cd papa-50-let
```

Если репозиторий приватный, настройте доступ к GitHub заранее (например, через SSH deploy key). Не вставляйте токен в URL или команды, которые могут сохраниться в истории shell.

### 3. Подготовить окружение и запустить

Файл `.env` содержит настройки портов, JSON-данные приглашения и `AUTOPLAY_MUSIC`. Он исключён из Git и Docker build context. Скопируйте пример, замените `INVITATION_CONFIG_JSON` данными события и при необходимости поменяйте порт публикации. `AUTOPLAY_MUSIC=true` просит браузер запустить фоновую музыку при открытии сайта; если браузер блокирует звук при загрузке, сайт повторит попытку при первом касании или нажатии клавиши. `false` оставляет музыку выключенной до нажатия кнопки справа внизу. Не передавайте `.env` через публичный Git. По умолчанию контейнер доступен только локальному reverse proxy на самом VPS.

```bash
cp .env.example .env
nano .env
sudo docker compose up -d --build
sudo docker compose ps
curl -I http://127.0.0.1:8080/
```

Сервис должен стать `healthy`; HTTP-заголовок должен содержать `200 OK`. Если на VPS уже занят порт 8080, поменяйте `HOST_PORT` в `.env`, а затем используйте новый порт в конфигурации reverse proxy.

### 4. Подключить домен и HTTPS

Настройте системный NGINX на VPS (вне Docker), установите пакет `nginx` и скопируйте пример, заменив домен:

```bash
sudo apt-get update
sudo apt-get install -y nginx
sudo cp deploy/nginx-vps.conf.example /etc/nginx/sites-available/papa-50-let
sudo nano /etc/nginx/sites-available/papa-50-let
sudo ln -s /etc/nginx/sites-available/papa-50-let /etc/nginx/sites-enabled/papa-50-let
sudo nginx -t
sudo systemctl reload nginx
```

Разрешите входящий TCP 80 и 443 в firewall/security group провайдера. После того как DNS A/AAAA-записи указывают на сервер, установите Certbot и получите сертификат для домена. Пример для Ubuntu:

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d invite.example.com -d www.invite.example.com
```

Введите ваш домен вместо `invite.example.com`. Certbot добавит TLS-конфигурацию и настроит продление сертификата; проверьте его командой `sudo certbot renew --dry-run`. NGINX proxy передаёт `Host`, исходный IP и схему запроса приложению. Сайт статический и не требует backend-сессий или forwarded-header настройки.

### 5. Обновить сайт

После отправки изменений в текущую ветку репозитория выполните на VPS:

```bash
cd /путь/к/papa-50-let
git pull --ff-only
sudo docker compose up -d --build
sudo docker compose ps
```

Пользовательские данные не хранятся: контейнер отдаёт только файлы сайта. Пересборка и пересоздание контейнера не удаляют загруженные данные. Чтобы обновить закэшированные ресурсы у гостей, CSS и JavaScript перепроверяются через час, изображения — через неделю, HTML не кэшируется.

### 6. Команды управления и диагностика

Запускайте перечисленные команды из каталога проекта на VPS:

```bash
sudo docker compose up -d --build
sudo docker compose down
sudo docker compose logs -f
sudo docker compose restart
sudo docker compose ps
sudo docker compose exec web nginx -t
curl -I http://127.0.0.1:8080/
```

`restart: unless-stopped` поднимает контейнер после сбоя и перезагрузки Docker/сервера, пока он не был остановлен вручную. После неудачного запуска смотрите `sudo docker compose logs --tail=100 web`, проверьте `sudo docker compose ps` и доступность порта командой `sudo ss -ltnp | grep 8080`. Для отката верните репозиторий на предыдущий коммит, затем повторите `sudo docker compose up -d --build`.

## Внешние ресурсы

Шрифты загружаются из Google Fonts. Фото дома музея загружается с сайта Kanoner; для них посетителям нужен доступ к соответствующим внешним доменам. Фон и фото праздничного тоста находятся локально в `assets/`.

## GitHub Pages / обычный статический хостинг

Для GitHub Pages в настройках Pages выберите ветку `main` и папку `/(root)`. Так как Git не содержит персональную конфигурацию, Pages покажет нейтральные заполнители. Чтобы не публиковать данные приглашения в Git, используйте Docker-развёртывание на VPS или настройте отдельный безопасный runtime-конфиг для статического хостинга. Для другого статического хостинга загрузите файлы сайта и папку `assets`. Docker-конфигурация нужна для VPS.
