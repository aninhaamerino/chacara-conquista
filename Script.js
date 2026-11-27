/* =========================================================
   CHÁCARA CONQUISTA — EFEITOS E INTERAÇÕES
========================================================= */

const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ponteiroFino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const WHATSAPP = "5518996197282";

// Todas as fotos da galeria (a ordem aqui é a ordem do lightbox)
const FOTOS = [
    ["piscina-dia", "Piscina com área coberta ao fundo"],
    ["rede-detalhe", "Rede à sombra das árvores"],
    ["caminho", "Caminho gramado sob céu de nuvens"],
    ["mesa-rustica", "Mesa rústica de madeira e vidro"],
    ["campo", "Campo de futebol gramado"],
    ["entrada", "Entrada da casa com geladeira e plantas"],
    ["hero-entardecer", "Entardecer com playground infantil"],
    ["piscinas-noite", "Piscinas iluminadas à noite"],
    ["sinuca", "Mesa de sinuca de frente para a piscina"],
    ["churrasqueira", "Churrasqueira com pia e bancada"],
    ["area-gourmet", "Área gourmet coberta"],
    ["sala", "Sala com sofá e mesa de jantar"],
    ["cozinha", "Cozinha completa"],
    ["suite", "Suíte com ar-condicionado"],
    ["rede", "Rede entre as árvores"],
    ["festa", "Mesa decorada para festa"],
    ["playground", "Playground infantil ao lado da piscina"],
    ["varanda", "Varanda coberta"],
    ["piscina-noite", "Piscina à noite"],
    ["hero-noite", "Vista noturna da chácara"],
].map(([nome, alt]) => ({ src: `image/fotos/${nome}.jpg`, alt }));


/* =========================================================
   SCROLL SUAVE (Lenis)
========================================================= */

let lenis = null;

if (!reduzMovimento && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    const raf = (t) => {
        lenis.raf(t);
        requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
}

function travarScroll(travar) {
    if (lenis) travar ? lenis.stop() : lenis.start();
    document.body.style.overflow = travar ? "hidden" : "";
}

function irPara(alvo) {
    if (lenis) {
        lenis.scrollTo(alvo, { offset: alvo.id === "inicio" ? 0 : -80, duration: 1.4 });
    } else {
        alvo.scrollIntoView({ behavior: reduzMovimento ? "auto" : "smooth" });
    }
}

$$('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (href === "#") {
            e.preventDefault();
            return;
        }
        const alvo = $(href);
        if (!alvo) return;
        e.preventDefault();
        fecharMenu();
        irPara(alvo);
    });
});


/* =========================================================
   TÍTULO DO HERO: PALAVRAS SOBEM UMA A UMA
========================================================= */

function dividirPalavras(el) {
    let i = 0;

    const percorrer = (no) => {
        [...no.childNodes].forEach((filho) => {
            if (filho.nodeType === Node.ELEMENT_NODE) {
                percorrer(filho);
                return;
            }
            if (filho.nodeType !== Node.TEXT_NODE) return;

            const frag = document.createDocumentFragment();

            filho.textContent.split(/(\s+)/).forEach((parte) => {
                if (!parte) return;
                if (/^\s+$/.test(parte)) {
                    frag.appendChild(document.createTextNode(" "));
                    return;
                }
                const w = document.createElement("span");
                const wi = document.createElement("span");
                w.className = "w";
                w.setAttribute("aria-hidden", "true");
                wi.className = "wi";
                wi.style.setProperty("--i", i++);
                wi.textContent = parte;
                w.appendChild(wi);
                frag.appendChild(w);
            });

            filho.replaceWith(frag);
        });
    };

    percorrer(el);
}

$$(".split").forEach((titulo) => {
    titulo.setAttribute("aria-label", titulo.textContent.replace(/\s+/g, " ").trim());
    dividirPalavras(titulo);
});


/* =========================================================
   REVEAL AO ROLAR (em cascata)
========================================================= */

$$("[data-stagger]").forEach((grupo) => {
    $$(".reveal", grupo).forEach((item, i) => {
        item.style.setProperty("--d", `${(i % 4) * 0.09}s`);
    });
});

const observerReveal = new IntersectionObserver(
    (entradas) => {
        entradas.forEach((entrada) => {
            if (!entrada.isIntersecting) return;
            const el = entrada.target;
            el.classList.add("in");
            observerReveal.unobserve(el);

            // depois da entrada, remove as classes para liberar os efeitos de hover
            const atraso = parseFloat(el.style.getPropertyValue("--d") || "0") * 1000;
            setTimeout(() => el.classList.remove("reveal", "in"), 1700 + atraso);
        });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
);

$$(".reveal").forEach((el) => observerReveal.observe(el));


/* =========================================================
   SCROLL: progresso, navbar, parallax
========================================================= */

const nav = $(".nav");
const progresso = $(".progresso");
const heroMedia = $(".hero-media");
const heroInner = $(".hero-inner");
let ultimoY = window.scrollY;
let agendado = false;

function aoRolar() {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const total = document.documentElement.scrollHeight - vh;

    progresso.style.setProperty("--p", total > 0 ? (y / total).toFixed(4) : 0);

    nav.classList.toggle("rolado", y > 40);

    if (!document.body.classList.contains("menu-aberto")) {
        if (y > ultimoY + 4 && y > 500) nav.classList.add("escondido");
        else if (y < ultimoY - 4) nav.classList.remove("escondido");
    }
    ultimoY = y;

    if (!reduzMovimento && y < vh * 1.2) {
        heroMedia.style.transform = `translate3d(0, ${y * 0.35}px, 0)`;
        heroInner.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
        heroInner.style.opacity = clamp(1 - y / (vh * 0.75), 0, 1);
    }

    agendado = false;
}

window.addEventListener("scroll", () => {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(aoRolar);
}, { passive: true });

aoRolar();


/* =========================================================
   LINK ATIVO NO MENU
========================================================= */

const linksNav = $$(".nav-links a");

const observerSecoes = new IntersectionObserver(
    (entradas) => {
        entradas.forEach((entrada) => {
            if (!entrada.isIntersecting) return;
            const id = `#${entrada.target.id}`;
            linksNav.forEach((a) => a.classList.toggle("atual", a.getAttribute("href") === id));
        });
    },
    { rootMargin: "-45% 0px -50% 0px" }
);

$$("main section[id]").forEach((s) => observerSecoes.observe(s));


/* =========================================================
   MENU MOBILE
========================================================= */

const burger = $(".burger");
const menu = $("#menuMobile");

function abrirMenu() {
    document.body.classList.add("menu-aberto");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Fechar menu");
    menu.setAttribute("aria-hidden", "false");
    nav.classList.remove("escondido");
    travarScroll(true);
}

function fecharMenu() {
    if (!document.body.classList.contains("menu-aberto")) return;
    document.body.classList.remove("menu-aberto");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Abrir menu");
    menu.setAttribute("aria-hidden", "true");
    travarScroll(false);
}

burger.addEventListener("click", () => {
    document.body.classList.contains("menu-aberto") ? fecharMenu() : abrirMenu();
});

window.addEventListener("resize", () => {
    if (window.innerWidth >= 992) fecharMenu();
});


/* =========================================================
   CURSOR PERSONALIZADO + BOTÕES MAGNÉTICOS
========================================================= */

if (ponteiroFino && !reduzMovimento) {
    document.documentElement.classList.add("cursor-on");

    const cursor = $(".cursor");
    let alvoX = -100, alvoY = -100, x = -100, y = -100;

    window.addEventListener("pointermove", (e) => {
        alvoX = e.clientX;
        alvoY = e.clientY;
        cursor.classList.remove("oculto");
    }, { passive: true });

    document.addEventListener("pointerleave", () => cursor.classList.add("oculto"));

    document.addEventListener("pointerover", (e) => {
        const naFoto = e.target.closest(".g-item");
        const interativo = e.target.closest("a, button, select, input, label, iframe");
        cursor.classList.toggle("ver", !!naFoto);
        cursor.classList.toggle("hover", !naFoto && !!interativo);
    });

    const seguir = () => {
        x += (alvoX - x) * 0.18;
        y += (alvoY - y) * 0.18;
        cursor.style.setProperty("--x", `${x}px`);
        cursor.style.setProperty("--y", `${y}px`);
        requestAnimationFrame(seguir);
    };
    seguir();

    $$(".magnetic").forEach((el) => {
        const base = getComputedStyle(el).transition;

        el.addEventListener("pointermove", (e) => {
            const r = el.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            el.style.transition = `${base}, transform 0.2s ease-out`;
            el.style.transform = `translate(${dx * 0.25}px, ${dy * 0.35}px)`;
        });

        el.addEventListener("pointerleave", () => {
            el.style.transition = `${base}, transform 0.7s ${EASE}`;
            el.style.transform = "";
        });
    });
}


/* =========================================================
   PAINÉIS DA ESTRUTURA (expandem no hover / toque)
========================================================= */

const paineis = $$(".painel");

function ativarPainel(painel) {
    paineis.forEach((p) => {
        const ativo = p === painel;
        p.classList.toggle("ativo", ativo);
        p.setAttribute("aria-expanded", ativo);
    });
}

paineis.forEach((painel) => {
    painel.addEventListener("click", () => ativarPainel(painel));
    painel.addEventListener("focus", () => ativarPainel(painel));
    if (ponteiroFino) painel.addEventListener("pointerenter", () => ativarPainel(painel));
});


/* =========================================================
   BRILHO NO CARD DE DESTAQUE
========================================================= */

const destaque = $(".destaque");

destaque.addEventListener("pointermove", (e) => {
    const r = destaque.getBoundingClientRect();
    destaque.style.setProperty("--mx", `${e.clientX - r.left}px`);
    destaque.style.setProperty("--my", `${e.clientY - r.top}px`);
});


/* =========================================================
   LIGHTBOX (todas as 16 fotos)
========================================================= */

const lightbox = $(".lightbox");
const lbImg = $(".lb-figura img", lightbox);
const lbContador = $(".lb-contador", lightbox);
const fotos = FOTOS;
let fotoAtual = 0;
let focoAnterior = null;

function mostrarFoto(i) {
    fotoAtual = (i + fotos.length) % fotos.length;
    const foto = fotos[fotoAtual];
    lbContador.textContent = `${fotoAtual + 1} / ${fotos.length}`;
    lbImg.classList.remove("pronta");

    setTimeout(() => {
        lbImg.onload = () => lbImg.classList.add("pronta");
        lbImg.alt = foto.alt;
        if (lbImg.getAttribute("src") === foto.src && lbImg.complete) {
            lbImg.classList.add("pronta");
        } else {
            lbImg.src = foto.src;
        }
    }, 160);

    // pré-carrega a próxima
    new Image().src = fotos[(fotoAtual + 1) % fotos.length].src;
}

function abrirLightbox(i) {
    focoAnterior = document.activeElement;
    lightbox.classList.add("aberto");
    lightbox.setAttribute("aria-hidden", "false");
    travarScroll(true);
    mostrarFoto(i);
    $(".lb-fechar", lightbox).focus();
}

function fecharLightbox() {
    lightbox.classList.remove("aberto");
    lightbox.setAttribute("aria-hidden", "true");
    lbImg.classList.remove("pronta");
    travarScroll(false);
    if (focoAnterior) focoAnterior.focus({ preventScroll: true });
}

$$(".g-item").forEach((item) => {
    item.addEventListener("click", () => abrirLightbox(parseInt(item.dataset.index, 10)));
});

$(".lb-fechar", lightbox).addEventListener("click", fecharLightbox);
$(".lb-prev", lightbox).addEventListener("click", () => mostrarFoto(fotoAtual - 1));
$(".lb-next", lightbox).addEventListener("click", () => mostrarFoto(fotoAtual + 1));

lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.classList.contains("lb-figura")) fecharLightbox();
});

let toqueX = null;
lightbox.addEventListener("touchstart", (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener("touchend", (e) => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(dx) > 50) mostrarFoto(fotoAtual + (dx < 0 ? 1 : -1));
    toqueX = null;
});

document.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("aberto")) {
        if (e.key === "Escape") fecharLightbox();
        if (e.key === "ArrowRight") mostrarFoto(fotoAtual + 1);
        if (e.key === "ArrowLeft") mostrarFoto(fotoAtual - 1);
        return;
    }
    if (e.key === "Escape") fecharMenu();
});


/* =========================================================
   FORMULÁRIO DE RESERVA → WHATSAPP
========================================================= */

const formulario = $("#formReserva");
const inputCheckin = $("#checkin");
const inputCheckout = $("#checkout");
const mensagem = $(".form-msg");

const paraISO = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const formatarData = (iso) => iso.split("-").reverse().join("/");

const hoje = new Date();
inputCheckin.min = paraISO(hoje);
inputCheckout.min = paraISO(new Date(hoje.getTime() + 86400000));

inputCheckin.addEventListener("change", () => {
    if (!inputCheckin.value) return;
    const [a, m, d] = inputCheckin.value.split("-").map(Number);
    const proximo = paraISO(new Date(a, m - 1, d + 1));
    inputCheckout.min = proximo;
    if (!inputCheckout.value || inputCheckout.value <= inputCheckin.value) inputCheckout.value = proximo;
});

// clicar em qualquer parte do campo abre o calendário
$$(".campo input[type='date']").forEach((input) => {
    input.closest(".campo").addEventListener("click", () => {
        if (typeof input.showPicker === "function") {
            try { input.showPicker(); } catch (_) { /* navegador não suporta */ }
        }
    });
});

function avisar(texto, ok = false) {
    mensagem.textContent = texto;
    mensagem.classList.toggle("ok", ok);
}

formulario.addEventListener("submit", (e) => {
    e.preventDefault();

    const checkin = inputCheckin.value;
    const checkout = inputCheckout.value;

    $$(".campo", formulario).forEach((c) => c.classList.remove("erro"));

    if (!checkin || !checkout) {
        if (!checkin) inputCheckin.closest(".campo").classList.add("erro");
        if (!checkout) inputCheckout.closest(".campo").classList.add("erro");
        avisar("Selecione as datas de check-in e check-out.");
        return;
    }

    if (checkout <= checkin) {
        inputCheckout.closest(".campo").classList.add("erro");
        avisar("A data de check-out deve ser depois do check-in.");
        return;
    }

    const noites = Math.round((new Date(checkout) - new Date(checkin)) / 86400000);

    const texto = [
        "Olá! Gostaria de consultar a disponibilidade da Chácara Conquista:",
        "",
        `📅 Check-in: ${formatarData(checkin)}`,
        `📅 Check-out: ${formatarData(checkout)} (${noites} ${noites === 1 ? "noite" : "noites"})`,
        `👤 Adultos: ${$("#adultos").value}`,
        `🧒 Crianças: ${$("#criancas").value}`,
    ].join("\n");

    avisar("Abrindo o WhatsApp…", true);
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
});
