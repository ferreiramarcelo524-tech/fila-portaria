// Este arquivo precisa ficar na RAIZ do site, na mesma pasta do index.html.
// Ele é responsável por mostrar a notificação mesmo quando o app está
// fechado ou o celular está com a tela bloqueada.
// Fase 1 push de chamada (2026-12-30): clique abre/foca o app; payload só
// de dados também exibe (payload com notification o navegador já exibe,
// então aqui não duplicamos).

importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyCDv9K7VtXwe81eAzQteQb83IYkebPasgE",
    authDomain: "expedicao-antifraud.firebaseapp.com",
    projectId: "expedicao-antifraud",
    storageBucket: "expedicao-antifraud.firebasestorage.app",
    messagingSenderId: "683256630906",
    appId: "1:683256630906:web:688866abf7f2d00e6eb5c3"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    // Com payload.notification o navegador/FCM já exibe sozinho.
    if (payload.notification) return;
    const dados = payload.data || {};
    const titulo = dados.title || "CD84 - Portaria";
    const opcoes = {
        body: dados.body || "",
        icon: "icon-192.png",
        badge: "favicon-32.png",
        vibrate: [200, 100, 200, 100, 200],
        tag: dados.tag || "cd84-chamada",
        renotify: true,
        requireInteraction: true,
        data: { url: dados.url || "./index.html" }
    };
    self.registration.showNotification(titulo, opcoes);
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const destino = (event.notification.data && event.notification.data.url) || "./index.html";
    const urlAbsoluta = new URL(destino, self.registration.scope).href;
    event.waitUntil(
        clients.matchAll({ type: "window", includeUncontrolled: true }).then((janelas) => {
            for (const janela of janelas) {
                if (janela.url.startsWith(self.registration.scope) && "focus" in janela) {
                    if ("navigate" in janela) janela.navigate(urlAbsoluta).catch(() => {});
                    return janela.focus();
                }
            }
            if (clients.openWindow) return clients.openWindow(urlAbsoluta);
        })
    );
});
