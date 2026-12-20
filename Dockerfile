FROM node:26.12.0-bookworm AS application
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ pkg-config libx11-dev libxkbfile-dev \
    libgtk-3-0 libnss3 libnspr4 libasound2 libgbm1 libdrm2 libxss1 \
    libxshmfence1 libxtst6 libatspi2.0-0 libxcomposite1 libxdamage1 libxrandr2 \
    xvfb x11vnc xauth x11-utils openbox novnc websockify dbus-x11 \
    openssh-client zsh ca-certificates fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
COPY scripts ./scripts
RUN npm ci
COPY . .
RUN npm run build && chown -R node:node /app
USER node
ENV DISPLAY=:99 SHELL=/bin/zsh LANG=C.UTF-8
EXPOSE 6080
CMD ["bash", "/app/docker/start-app.sh"]

FROM debian:bookworm-slim AS demo-ssh
RUN apt-get update && apt-get install -y --no-install-recommends openssh-server ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --create-home --shell /bin/bash labuser \
    && echo 'labuser:lab-demo-only' | chpasswd \
    && mkdir -p /run/sshd /home/labuser/demo/subdir /home/labuser/.ssh \
    && printf 'SSH-X demo\n' > /home/labuser/demo/example.txt \
    && chown -R labuser:labuser /home/labuser \
    && chmod 700 /home/labuser/.ssh \
    && rm -f /etc/ssh/ssh_host_*_key /etc/ssh/ssh_host_*_key.pub
COPY docker/sshd_config /etc/ssh/sshd_config
COPY docker/start-ssh.sh /usr/local/bin/start-ssh.sh
CMD ["bash", "/usr/local/bin/start-ssh.sh"]
