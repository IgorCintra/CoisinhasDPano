document.documentElement.classList.add("js");

{
    const nav = document.getElementById("nav");
    const toggle = document.getElementById("menu-toggle");
    const burger = document.getElementById("burger");
    const menuLinks = nav.querySelectorAll("#menu a");

    function syncMenu() {
        const open = toggle.checked;
        burger.setAttribute("aria-expanded", open ? "true" : "false");
        burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    }

    function closeMenu() {
        if (toggle.checked) {
            toggle.checked = false;
            syncMenu();
        }
    }

    toggle.addEventListener("change", syncMenu);

    burger.addEventListener("click", function (e) {
        e.preventDefault();
        toggle.checked = !toggle.checked;
        syncMenu();
    });

    burger.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle.checked = !toggle.checked;
            syncMenu();
        }
    });

    document.addEventListener("click", function (e) {
        if (!nav.contains(e.target)) closeMenu();
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeMenu();
    });

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.matchMedia("(max-width: 600px)");
    const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const hasObserver = "IntersectionObserver" in window;

    function onMediaChange(mq, fn) {
        if (mq.addEventListener) {
            mq.addEventListener("change", fn);
        } else if (mq.addListener) {
            mq.addListener(fn);
        }
    }

    function buzz(ms) {
        try {
            if (navigator.vibrate) navigator.vibrate(ms || 12);
        } catch (err) {
        }
    }

    function safely(name, fn) {
        try {
            fn();
        } catch (err) {
            console.warn("Coisinhas d'Pano: a parte \"" + name + "\" não funcionou neste navegador.", err);
        }
    }

    safely("revelar", function () {
        const items = document.querySelectorAll(".reveal");

        if (!hasObserver) {
            items.forEach((el) => el.classList.add("in"));
            return;
        }

        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        items.forEach((el) => revealObserver.observe(el));
    });

    safely("título", function () {
        const typed = document.getElementById("typed");
        const words = typed.dataset.words.split("|");
        const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

        async function typeLoop() {
            for (let w = 1; w < words.length; w++) {
                await sleep(2200);
                while (typed.textContent.length) {
                    typed.textContent = typed.textContent.slice(0, -1);
                    await sleep(60);
                }
                for (const letra of words[w]) {
                    typed.textContent += letra;
                    await sleep(110);
                }
            }
            typed.classList.remove("typing");
        }

        typeLoop();
    });

    safely("rolagem", function () {
        const stitchLine = document.querySelector("#stitch line");
        const steps = document.getElementById("steps");
        const art = document.getElementById("art");
        const navLinks = Array.prototype.slice.call(menuLinks);
        const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href")));

        function onScroll() {
            const y = window.scrollY || window.pageYOffset;

            nav.classList.toggle("scrolled", y > 10);

            const done = Math.min(1, y / (innerHeight * 0.6));
            stitchLine.setAttribute("x2", 1000 * done);

            let current = -1;
            sections.forEach((sec, i) => {
                if (sec && sec.getBoundingClientRect().top < innerHeight * 0.4) {
                    current = i;
                }
            });
            navLinks.forEach((a, i) => a.classList.toggle("active", i === current));

            const r = steps.getBoundingClientRect();
            const fill = (innerHeight * 0.75 - r.top) / r.height;
            steps.style.setProperty("--fill", Math.max(0, Math.min(1, fill)));

            if (!hasMouse && !reduceMotion && y < innerHeight) {
                art.style.transform = "translateY(" + y * 0.15 + "px) rotate(" + y * 0.03 + "deg)";
            }
        }

        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
    });

    safely("mouse", function () {
        if (!hasMouse || reduceMotion) return;

        const art = document.getElementById("art");
        document.querySelector(".hero").addEventListener("mousemove", (e) => {
            const x = (e.clientX / innerWidth - 0.5) * 16;
            const y = (e.clientY / innerHeight - 0.5) * 16;
            art.style.transform = "translate(" + x + "px, " + y + "px)";
        });

        document.querySelectorAll(".card").forEach((card) => {
            card.addEventListener("mousemove", (e) => {
                const r = card.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width - 0.5;
                const py = (e.clientY - r.top) / r.height - 0.5;
                card.style.setProperty("--ry", px * 10 + "deg");
                card.style.setProperty("--rx", -py * 10 + "deg");
            });

            card.addEventListener("mouseleave", () => {
                card.style.setProperty("--ry", "0deg");
                card.style.setProperty("--rx", "0deg");
            });
        });
    });

    safely("carrossel", function () {
        const grid = document.getElementById("cards");
        const cards = Array.prototype.slice.call(grid.querySelectorAll(".card"));
        const dots = document.getElementById("dots");

        grid.classList.add("carousel");
        dots.removeAttribute("aria-hidden");
        dots.setAttribute("role", "group");
        dots.setAttribute("aria-label", "Escolher modelo");
        dots.innerHTML = cards.map((card, i) =>
            '<button type="button" aria-label="Ver ' + card.querySelector("h3").textContent + '" data-i="' + i + '"></button>'
        ).join("");
        const dotEls = Array.prototype.slice.call(dots.children);

        function goToCard(index) {
            const card = cards[index];
            if (!card) return;
            const left = card.offsetLeft - (grid.clientWidth - card.offsetWidth) / 2;
            grid.scrollTo({ left: left, behavior: "smooth" });
            setActive(index);
        }

        dotEls.forEach((dot, i) => {
            dot.addEventListener("click", () => {
                goToCard(i);
                buzz(10);
            });
        });

        dots.addEventListener("keydown", (e) => {
            const current = dotEls.indexOf(document.activeElement);
            if (current < 0) return;
            let next = current;
            if (e.key === "ArrowRight") next = Math.min(cards.length - 1, current + 1);
            if (e.key === "ArrowLeft") next = Math.max(0, current - 1);
            if (next !== current) {
                e.preventDefault();
                dotEls[next].focus();
                goToCard(next);
            }
        });

        document.querySelectorAll("footer [data-card]").forEach((link) => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                const i = Number(link.getAttribute("data-card"));
                document.getElementById("modelos").scrollIntoView({ behavior: "smooth", block: "start" });
                setTimeout(() => {
                    if (isMobile.matches) goToCard(i);
                    const svg = cards[i].querySelector(".pic svg");
                    if (svg.animate) {
                        svg.animate([
                            { transform: "scale(1)" },
                            { transform: "scale(1.18) rotate(5deg)" },
                            { transform: "scale(1)" }
                        ], { duration: 600, easing: "ease-out" });
                    }
                }, 700);
            });
        });

        function setActive(index) {
            cards.forEach((c, i) => c.classList.toggle("active", isMobile.matches && i === index));
            dotEls.forEach((d, i) => d.classList.toggle("on", i === index));
        }

        if (hasObserver) {
            const cardObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) setActive(cards.indexOf(entry.target));
                });
            }, { root: grid, threshold: 0.6 });

            cards.forEach((c) => cardObserver.observe(c));
        } else {
            grid.addEventListener("scroll", () => {
                setActive(Math.round(grid.scrollLeft / (cards[0].offsetWidth + 14)));
            }, { passive: true });
        }

        onMediaChange(isMobile, () => setActive(0));
        setActive(0);

        if (!reduceMotion && hasObserver) {
            const hint = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting && isMobile.matches) {
                    hint.disconnect();
                    setTimeout(() => {
                        grid.scrollBy({ left: 60, behavior: "smooth" });
                        setTimeout(() => grid.scrollBy({ left: -60, behavior: "smooth" }), 450);
                    }, 700);
                }
            }, { threshold: 0.6 });
            hint.observe(grid);
        }
    });

    safely("cores", function () {
        const radios = Array.prototype.slice.call(document.querySelectorAll(".sw input"));
        const previewSvg = document.querySelector(".preview svg");
        const previewBody = document.getElementById("previewBody");
        const heroBody = document.querySelector(".art .tag .body");
        const colorName = document.getElementById("colorName");

        const cssHandlesIt = window.CSS && CSS.supports && CSS.supports("selector(:has(a))");

        function replay(el, cls) {
            el.classList.remove(cls);
            void el.getBoundingClientRect();
            el.classList.add(cls);
        }

        function apply(radio) {
            if (!cssHandlesIt) {
                radios.forEach((r) => r.parentNode.classList.toggle("on", r === radio));
                previewBody.setAttribute("fill", radio.value);
                heroBody.setAttribute("fill", radio.value);
                colorName.textContent = radio.getAttribute("aria-label");
            }
        }

        radios.forEach((radio) => {
            radio.addEventListener("change", () => {
                apply(radio);
                replay(radio.parentNode, "pop");
                replay(previewSvg, "pop");
                buzz();
            });
        });

        const checked = radios.filter((r) => r.checked)[0];
        if (checked) apply(checked);
    });

    safely("ondinha", function () {
        document.querySelectorAll(".btn").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                const r = btn.getBoundingClientRect();
                const size = Math.max(r.width, r.height);
                const ripple = document.createElement("span");
                ripple.className = "ripple";
                ripple.style.width = ripple.style.height = size + "px";
                ripple.style.left = e.clientX - r.left - size / 2 + "px";
                ripple.style.top = e.clientY - r.top - size / 2 + "px";
                btn.appendChild(ripple);
                ripple.addEventListener("animationend", () => ripple.remove());
            });
        });
    });

    safely("corações", function () {
        if (reduceMotion) return;

        const heartSvg =
            '<svg viewBox="0 0 24 24">' +
                '<path d="M12 21 C-6 9 5-3 12 5 C19-3 30 9 12 21Z" fill="#e2a9b4"/>' +
            "</svg>";

        function burst(x, y) {
            for (let i = 0; i < 7; i++) {
                const h = document.createElement("div");
                h.className = "heart";
                h.innerHTML = heartSvg;
                h.style.left = x - 11 + "px";
                h.style.top = y - 11 + "px";
                h.style.setProperty("--x", (Math.random() - 0.5) * 140 + "px");
                h.style.setProperty("--r", (Math.random() - 0.5) * 90 + "deg");
                h.style.animationDelay = i * 0.05 + "s";
                document.body.appendChild(h);
                h.addEventListener("animationend", () => h.remove());
            }
        }

        document.getElementById("logo").addEventListener("click", (e) => burst(e.clientX, e.clientY));
        document.getElementById("footLogo").addEventListener("click", (e) => burst(e.clientX, e.clientY));
    });

    safely("opções do menu", function () {
        const closeDelay = 320;

        function ripple(link, e) {
            const r = link.getBoundingClientRect();
            const size = Math.max(r.width, r.height);
            const x = (e.clientX || r.left + r.width / 2) - r.left - size / 2;
            const y = (e.clientY || r.top + r.height / 2) - r.top - size / 2;
            const dot = document.createElement("span");
            dot.className = "ripple";
            dot.style.width = dot.style.height = size + "px";
            dot.style.left = x + "px";
            dot.style.top = y + "px";
            link.appendChild(dot);
            dot.addEventListener("animationend", () => dot.remove());
        }

        function flashTitle(section) {
            const title = section.querySelector(".head h2, h2");
            if (!title) return;
            title.classList.remove("flash");
            void title.getBoundingClientRect();
            title.classList.add("flash");
            title.addEventListener("animationend", () => title.classList.remove("flash"), { once: true });
        }

        for (let i = 0; i < menuLinks.length; i++) {
            const link = menuLinks[i];

            link.addEventListener("click", (e) => {
                const target = document.querySelector(link.getAttribute("href"));
                if (!target) return;

                const isDrawer = toggle.checked;
                e.preventDefault();

                ripple(link, e);
                link.classList.add("tapped");
                buzz(15);

                setTimeout(() => {
                    closeMenu();
                    link.classList.remove("tapped");

                    setTimeout(() => {
                        target.scrollIntoView({ behavior: "smooth", block: "start" });
                        if (history.replaceState) history.replaceState(null, "", link.getAttribute("href"));
                        setTimeout(() => flashTitle(target), 550);
                    }, isDrawer ? 200 : 0);
                }, isDrawer ? closeDelay : 0);
            });
        }
    });

    safely("rodapé", function () {
        function tap(el) {
            el.classList.remove("tapped");
            void el.getBoundingClientRect();
            el.classList.add("tapped");
            clearTimeout(el._tapTimer);
            el._tapTimer = setTimeout(() => el.classList.remove("tapped"), 900);
        }

        function flashTitle(section) {
            const title = section.querySelector("h2");
            if (!title) return;
            title.classList.remove("flash");
            void title.getBoundingClientRect();
            title.classList.add("flash");
            title.addEventListener("animationend", () => title.classList.remove("flash"), { once: true });
        }

        document.querySelectorAll("footer ul a").forEach((link) => {
            link.addEventListener("click", (e) => {
                tap(link);
                buzz(10);

                if (link.hasAttribute("data-card")) return;

                const target = document.querySelector(link.getAttribute("href"));
                if (!target) return;
                e.preventDefault();

                setTimeout(() => {
                    target.scrollIntoView({ behavior: "smooth", block: "start" });
                    setTimeout(() => flashTitle(target), 650);
                }, 250);
            });
        });

        document.querySelectorAll(".badges span, .foot-contact li").forEach((item) => {
            item.addEventListener("click", () => {
                tap(item);
                buzz(8);
            });
        });
    });

    /* =========================================================
       ATELIÊ DE PERSONALIZAÇÃO
       Ao tocar num modelo, abre uma tela por cima do site onde a
       pessoa escolhe tamanho, estampa, cores, forro, bordado e
       extras. Um desenho simples (SVG) mostra como pode ficar,
       sempre marcado como "meramente ilustrativo". No fim, o
       resumo pode ser copiado ou enviado pelo WhatsApp.
       ========================================================= */
    safely("ateliê", function () {

        /* ---------- Configuração ---------- */

        // Número do WhatsApp da Simone: só números, com 55 + DDD. Ex.: "5511999998888".
        // Enquanto estiver vazio, o WhatsApp abre com o pedido pronto e a pessoa escolhe o contato.
        const WHATSAPP_NUMERO = "";

        // Cada modelo: nome, artigo ("sua Box", "seu Envelope"), tipo de fecho e extras disponíveis
        const PRODUTOS = {
            box:      { nome: "Box",          artigo: "sua", fecho: "Zíper", pecas: false, alca: "Alça de mão",     pingente: true,  largura: 150 },
            envelope: { nome: "Envelope",     artigo: "seu", fecho: "Botão", pecas: false, alca: "Alça de pulso",   pingente: false, largura: 170 },
            kit:      { nome: "Kit viagem",   artigo: "seu", fecho: "Zíper", pecas: true,  alca: "Alça de mão",     pingente: true,  largura: 120 },
            trecos:   { nome: "Porta-trecos", artigo: "seu", fecho: "Zíper", pecas: false, alca: "Cordão de pulso", pingente: true,  largura: 170 }
        };

        // Explicação curta de cada modelo, mostrada logo abaixo da escolha do modelo
        // Frase curta que aparece em cada opção de modelo, antes de a pessoa escolher
        const CHAMADAS = {
            box: "Fica em pé e cabe muita coisa",
            envelope: "Plana, com aba e botão",
            kit: "Conjunto de 2 ou 3 peças que se encaixam",
            trecos: "Pequena, vai em qualquer bolsa"
        };

        const DESCRICOES = {
            box: "Formato quadradinho que fica em pé e cabe muita coisa. Ótima para maquiagem e skincare.",
            envelope: "Plana e elegante, com aba e botão. Perfeita para documentos, carregadores e absorventes.",
            kit: "Um conjunto de 2 ou 3 necessaires de tamanhos diferentes que se encaixam umas nas outras, para separar higiene, maquiagem e acessórios. Todas as peças seguem as cores e o acabamento que você escolher aqui.",
            trecos: "Pequena, para lápis, pincéis, linhas e agulhas. Vai em qualquer bolsa."
        };

        // Listas de opções: [valor, nome que aparece]
        const TAMANHOS = [["P", "Pequena (P)"], ["M", "Média (M)"], ["G", "Grande (G)"]];
        const ESCALA = { P: 0.8, M: 0.9, G: 1 };
        const ESTAMPAS = [["liso", "Liso"], ["poa", "Poá"], ["xadrez", "Xadrez"], ["listras", "Listras"], ["flores", "Florzinha"]];
        const CORES_TECIDO = [
            ["#e2a9b4", "Rosé"], ["#0b0a0b", "Preto"], ["#c98593", "Rosa antigo"], ["#f3d6c9", "Nude"],
            ["#7d4a57", "Vinho"], ["#d8c3c8", "Lavanda acinzentada"], ["#2c2427", "Grafite"], ["#ecb9a6", "Pêssego"]
        ];
        const CORES_FECHO = [["#f7e4e7", "Rosé claro"], ["#ffffff", "Branco"], ["#1a1416", "Preto"], ["#c9a45c", "Dourado"], ["#7d4a57", "Vinho"]];
        const CORES_ESTAMPA = [["#7d4a57", "Vinho"], ["#ffffff", "Branco"], ["#1a1416", "Preto"], ["#e2a9b4", "Rosé"], ["#c9a45c", "Dourado"], ["#f3d6c9", "Nude"]];
        const FORROS = [["impermeavel", "Impermeável"], ["algodao", "Algodão"]];
        const CORES_FORRO = [["#e2a9b4", "Rosé"], ["#ffffff", "Branco"], ["#f3d6c9", "Nude"], ["#d8c3c8", "Lavanda"], ["#2c2427", "Grafite"]];
        const PECAS = [["2", "2 peças"], ["3", "3 peças"]];
        const COMPOSICAO = { "2": "uma grande e uma média", "3": "uma grande, uma média e uma pequena" };
        const CORES_LINHA = [["#ffffff", "Branca"], ["#1a1416", "Preta"], ["#e2a9b4", "Rosé"], ["#c9a45c", "Dourada"], ["#7d4a57", "Vinho"]];
        const LETRAS = [["cursiva", "Cursiva"], ["bastao", "Bastão"]];
        const LIMITE_NOME = 14;

        // Escolhas iniciais de cada modelo
        function estadoInicial() {
            return {
                tamanho: "M", estampa: "liso", corEstampa: "#7d4a57", tecido: "#e2a9b4", fecho: "#f7e4e7",
                forro: "impermeavel", corForro: "#e2a9b4", pecas: "2",
                nome: "", linha: "#ffffff", letra: "cursiva", alca: false, pingente: false
            };
        }

        /* ---------- Elementos da tela ---------- */
        const studio = document.getElementById("studio");
        const studioBody = document.getElementById("studioBody");
        const titulo = document.getElementById("studioTitle");
        const btnFechar = document.getElementById("studioClose");
        const btnRecomecar = document.getElementById("studioReset");
        const form = document.getElementById("studioForm");
        const campos = document.getElementById("studioFields");
        const svg = document.getElementById("stageSvg");
        const arte = document.getElementById("stageArt");
        const resumoTitulo = document.getElementById("summaryTitle");
        const resumoLista = document.getElementById("summaryList");
        const linkWhats = document.getElementById("whatsOrder");
        const avisoCopia = document.getElementById("copyFeedback");

        const estados = {};
        let produto = "box";
        let estado = null;
        let aberto = false;
        let abertoPeloSite = false;
        let ultimoFoco = null;

        // Devolve o nome que aparece para um valor de uma lista. Ex.: nomeDe(CORES_TECIDO, "#7d4a57") → "Vinho"
        function nomeDe(lista, valor) {
            const item = lista.filter((i) => i[0] === valor)[0];
            return item ? item[1] : "";
        }

        // Cor dos detalhes da estampa: escura em tecidos claros, branca em tecidos escuros
        function contraste(hex) {
            const n = parseInt(hex.slice(1), 16);
            const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
            const luz = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            return luz > 0.6 ? "#7d4a57" : "#ffffff";
        }

        /* ---------- Montagem das opções (formulário) ---------- */

        function grupo(numero, tituloGrupo, chave, conteudo) {
            return '<fieldset data-key="' + chave + '">' +
                '<legend><span class="step-n">' + numero + "</span>" + tituloGrupo +
                '<small data-show="' + chave + '"></small></legend>' + conteudo + "</fieldset>";
        }

        function chips(nome, lista, atual) {
            return '<div class="opt-row">' + lista.map((i) =>
                '<label><input type="radio" name="' + nome + '" value="' + i[0] + '"' + (i[0] === atual ? " checked" : "") + ">" +
                '<span class="chip">' + i[1] + "</span></label>"
            ).join("") + "</div>";
        }

        function bolinhas(nome, lista, atual) {
            return '<div class="opt-row">' + lista.map((i) =>
                '<label title="' + i[1] + '"><input type="radio" name="' + nome + '" value="' + i[0] + '" aria-label="' + i[1] + '"' + (i[0] === atual ? " checked" : "") + ">" +
                '<span class="dot" style="background:' + i[0] + '"></span></label>'
            ).join("") + "</div>";
        }

        function estampas(atual) {
            return '<div class="opt-row">' + ESTAMPAS.map((i) =>
                '<label><input type="radio" name="estampa" value="' + i[0] + '"' + (i[0] === atual ? " checked" : "") + ">" +
                '<span class="swatch"><i class="pt-' + i[0] + '"></i>' + i[1] + "</span></label>"
            ).join("") + "</div>";
        }

        // Opções de modelo: nome e uma frase curta, para a pessoa entender antes de escolher
        function modelos(atual) {
            return '<div class="opt-row model-row">' + Object.keys(PRODUTOS).map((k) =>
                '<label><input type="radio" name="modelo" value="' + k + '"' + (k === atual ? " checked" : "") + ">" +
                '<span class="chip"><b>' + PRODUTOS[k].nome + "</b><small>" + CHAMADAS[k] + "</small></span></label>"
            ).join("") + "</div>";
        }

        function caixinha(nome, rotulo, marcado) {
            return '<label><input type="checkbox" name="' + nome + '"' + (marcado ? " checked" : "") + ">" +
                '<span class="chip">' + rotulo + "</span></label>";
        }

        function montarCampos() {
            const p = PRODUTOS[produto];
            let n = 0;
            let html = '<p class="fields-note">As imagens são ilustrativas e servem só para ajudar a imaginar a sua peça.</p>';

            html += grupo(++n, "Modelo", "modelo",
                modelos(produto) +
                (produto === "kit" ? '<p class="model-desc is-kit"><b>O que é o Kit viagem?</b> ' : '<p class="model-desc">') + DESCRICOES[produto] + "</p>");
            html += grupo(++n, "Tamanho", "tamanho", chips("tamanho", TAMANHOS, estado.tamanho));
            if (p.pecas) html += grupo(++n, "Quantas peças", "pecas", chips("pecas", PECAS, estado.pecas) +
                '<p class="model-desc">2 peças: uma grande e uma média. 3 peças: grande, média e pequena, uma dentro da outra.</p>');
            html += grupo(++n, "Estampa do tecido", "estampa", estampas(estado.estampa) +
                '<div class="pattern-color"><span class="sub-label">Cor da estampa<span class="pattern-hint"> · escolha uma estampa acima para ver</span></span>' + bolinhas("corEstampa", CORES_ESTAMPA, estado.corEstampa) + "</div>");
            html += grupo(++n, "Cor do tecido", "tecido", bolinhas("tecido", CORES_TECIDO, estado.tecido));
            html += grupo(++n, "Cor do " + p.fecho.toLowerCase(), "fecho", bolinhas("fecho", CORES_FECHO, estado.fecho));
            html += grupo(++n, "Forro", "forro",
                chips("forro", FORROS, estado.forro) +
                '<span class="sub-label">Cor do forro</span>' + bolinhas("corForro", CORES_FORRO, estado.corForro));
            html += grupo(++n, "Nome bordado", "nome",
                '<label class="name-field"><span class="sub-label">Nome ou iniciais (opcional)</span>' +
                '<input type="text" name="nome" maxlength="' + LIMITE_NOME + '" autocomplete="off" placeholder="Ex.: Ana">' +
                "<small>Até " + LIMITE_NOME + " letras.</small></label>" +
                '<span class="sub-label">Cor da linha</span>' + bolinhas("linha", CORES_LINHA, estado.linha) +
                '<span class="sub-label">Tipo de letra</span>' + chips("letra", LETRAS, estado.letra));
            html += grupo(++n, "Extras", "extras", '<div class="opt-row">' +
                caixinha("alca", p.alca, estado.alca) +
                (p.pingente ? caixinha("pingente", "Pingente de coração no zíper", estado.pingente) : "") + "</div>");

            campos.innerHTML = html;
            // O nome digitado entra pela propriedade value (nunca dentro do HTML)
            form.elements.nome.value = estado.nome;
        }

        /* ---------- Desenho ilustrativo (SVG) ---------- */

        // Uma peça com zíper: forro aparecendo, corpo de tecido, zíper, puxador, costura e sombra lateral
        function pecaComZiper(x, y, w, h, r, extra) {
            return '<g class="peca ' + (extra || "") + '">' +
                '<ellipse cx="' + (x + w / 2) + '" cy="' + (y + h + 6) + '" rx="' + (w / 2) + '" ry="7" fill="#000" opacity=".12"/>' +
                '<rect class="lin" x="' + (x + 8) + '" y="' + (y - 8) + '" width="' + (w - 16) + '" height="14" rx="6"/>' +
                '<rect class="shine" x="' + (x + 8) + '" y="' + (y - 8) + '" width="' + (w - 16) + '" height="5" rx="2.5" fill="#fff"/>' +
                '<rect class="fab" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"/>' +
                '<rect x="' + (x + w - 28) + '" y="' + y + '" width="28" height="' + h + '" rx="' + r + '" fill="#000" opacity=".07"/>' +
                '<rect class="zip" x="' + x + '" y="' + y + '" width="' + w + '" height="12" rx="6"/>' +
                '<line x1="' + (x + 8) + '" y1="' + (y + 6) + '" x2="' + (x + w - 8) + '" y2="' + (y + 6) + '" stroke="#000" stroke-opacity=".25" stroke-width="3" stroke-dasharray="2 2"/>' +
                '<rect class="zip" x="' + (x + w - 34) + '" y="' + (y + 2) + '" width="12" height="22" rx="4" stroke="#000" stroke-opacity=".2"/>' +
                '<rect class="costura" x="' + (x + 12) + '" y="' + (y + 22) + '" width="' + (w - 24) + '" height="' + (h - 34) + '" rx="' + Math.max(4, r - 6) + '" fill="none" stroke-width="2" stroke-dasharray="7 6"/>' +
                "</g>";
        }

        // Pingente de coração pendurado no puxador (x, y = ponta do puxador)
        function pingente(x, y) {
            return '<g class="charm">' +
                '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 10) + '" stroke="#8a6a3a" stroke-width="1.5"/>' +
                '<path d="M' + x + " " + (y + 30) + " C" + (x - 16) + " " + (y + 20) + " " + (x - 11) + " " + (y + 8) + " " + x + " " + (y + 15) +
                " C" + (x + 11) + " " + (y + 8) + " " + (x + 16) + " " + (y + 20) + " " + x + " " + (y + 30) + 'Z" fill="#e2a9b4" stroke="#b56d7c" stroke-width="1.5"/>' +
                "</g>";
        }

        function textoNome(x, y) {
            return '<text class="name" x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="middle"></text>';
        }

        // Desenho de cada modelo. Classes usadas pelo atualizar(): fab, zip, lin, shine, costura, strap, charm, name, piece3
        function desenho(id) {
            if (id === "box") {
                return '<path class="strap" d="M72 100 C66 8 254 8 248 100" fill="none" stroke-width="9" stroke-linecap="round"/>' +
                    pecaComZiper(58, 76, 204, 134, 16) +
                    pingente(234, 98) +
                    textoNome(160, 150);
            }
            if (id === "envelope") {
                return '<path class="strap" d="M50 150 C8 150 8 204 50 198" fill="none" stroke-width="7" stroke-linecap="round"/>' +
                    '<ellipse cx="160" cy="214" rx="114" ry="7" fill="#000" opacity=".12"/>' +
                    '<rect class="fab" x="46" y="58" width="228" height="150" rx="10"/>' +
                    '<path class="costura" d="M58 196 H262" fill="none" stroke-width="2" stroke-dasharray="7 6"/>' +
                    '<path class="lin" d="M46 58 H274 L160 136 Z"/>' +
                    '<path class="shine" d="M60 58 H260 L254 62 H66 Z" fill="#fff"/>' +
                    '<path class="fab" d="M50 58 H270 L160 128 Z"/>' +
                    '<path d="M50 58 H270 L160 128 Z" fill="#000" opacity=".08"/>' +
                    '<path class="costura" d="M66 64 L160 122 L254 64" fill="none" stroke-width="2" stroke-dasharray="7 6"/>' +
                    '<circle class="zip" cx="160" cy="124" r="10" stroke="#000" stroke-opacity=".2"/>' +
                    '<circle cx="157" cy="121" r="1.6" fill="#000" opacity=".35"/><circle cx="163" cy="121" r="1.6" fill="#000" opacity=".35"/>' +
                    '<circle cx="157" cy="127" r="1.6" fill="#000" opacity=".35"/><circle cx="163" cy="127" r="1.6" fill="#000" opacity=".35"/>' +
                    textoNome(160, 170);
            }
            if (id === "kit") {
                return '<path class="strap" d="M54 62 C50 -4 190 -4 186 62" fill="none" stroke-width="8" stroke-linecap="round"/>' +
                    pecaComZiper(40, 40, 160, 122, 14) +
                    pingente(172, 62) +
                    textoNome(116, 104) +
                    pecaComZiper(178, 92, 118, 90, 12) +
                    pecaComZiper(104, 158, 98, 64, 10, "piece3");
            }
            return '<path class="strap" d="M42 141 C2 141 2 198 38 192" fill="none" stroke-width="5" stroke-linecap="round"/>' +
                '<ellipse cx="160" cy="194" rx="118" ry="7" fill="#000" opacity=".12"/>' +
                '<rect class="lin" x="72" y="88" width="176" height="14" rx="6"/>' +
                '<rect class="shine" x="72" y="88" width="176" height="5" rx="2.5" fill="#fff"/>' +
                '<rect class="fab" x="40" y="96" width="240" height="92" rx="46"/>' +
                '<rect class="zip" x="66" y="96" width="188" height="11" rx="5.5"/>' +
                '<line x1="74" y1="101.5" x2="246" y2="101.5" stroke="#000" stroke-opacity=".25" stroke-width="3" stroke-dasharray="2 2"/>' +
                '<rect class="zip" x="226" y="98" width="12" height="22" rx="4" stroke="#000" stroke-opacity=".2"/>' +
                '<rect class="costura" x="54" y="114" width="212" height="62" rx="31" fill="none" stroke-width="2" stroke-dasharray="7 6"/>' +
                pingente(232, 120) +
                textoNome(160, 146);
        }

        function montarDesenho() {
            arte.innerHTML = desenho(produto);
        }

        // Aplica as escolhas atuais ao desenho, sem redesenhar (assim as cores mudam com transição)
        function atualizarDesenho() {
            const p = PRODUTOS[produto];
            const padrao = "url(#pt-" + estado.estampa + ")";
            const detalhe = contraste(estado.tecido);

            svg.querySelectorAll(".pbg").forEach((el) => el.setAttribute("fill", estado.tecido));
            svg.querySelectorAll(".pfg").forEach((el) => el.setAttribute("fill", estado.corEstampa));
            svg.querySelectorAll(".pmid").forEach((el) => el.setAttribute("fill", contraste(estado.corEstampa) === "#7d4a57" ? "#f2d17a" : "#f7e4e7"));

            // A cor da estampa fica sempre à vista; com tecido liso, aparece mais apagada e com uma dica
            const corEstampaBox = campos.querySelector(".pattern-color");
            if (corEstampaBox) corEstampaBox.classList.toggle("is-muted", estado.estampa === "liso");

            // Os quadradinhos de estampa seguem as cores escolhidas (tecido e estampa)
            campos.style.setProperty("--tec", estado.tecido);
            campos.style.setProperty("--est", estado.corEstampa);
            campos.style.setProperty("--mid", contraste(estado.corEstampa) === "#7d4a57" ? "#f2d17a" : "#f7e4e7");

            arte.querySelectorAll(".fab").forEach((el) => el.setAttribute("fill", padrao));
            arte.querySelectorAll(".strap").forEach((el) => el.setAttribute("stroke", padrao));
            arte.querySelectorAll(".zip").forEach((el) => el.setAttribute("fill", estado.fecho));
            arte.querySelectorAll(".lin").forEach((el) => el.setAttribute("fill", estado.corForro));
            arte.querySelectorAll(".shine").forEach((el) => el.setAttribute("opacity", estado.forro === "impermeavel" ? ".45" : "0"));
            arte.querySelectorAll(".costura").forEach((el) => el.setAttribute("stroke", detalhe));

            arte.querySelectorAll(".strap").forEach((el) => el.classList.toggle("is-off", !estado.alca));
            arte.querySelectorAll(".charm").forEach((el) => el.classList.toggle("is-off", !(p.pingente && estado.pingente)));
            arte.querySelectorAll(".piece3").forEach((el) => el.classList.toggle("is-off", estado.pecas !== "3"));

            arte.style.transform = "scale(" + ESCALA[estado.tamanho] + ")";

            // Nome bordado: entra como texto (textContent), e diminui se for comprido para caber na peça
            const nome = arte.querySelector(".name");
            const texto = estado.nome.trim();
            const cursiva = estado.letra === "cursiva";
            const base = cursiva ? 40 : 24;
            const largura = cursiva ? 0.42 : 0.72;
            const tamanho = texto ? Math.min(base, p.largura / (texto.length * largura)) : base;
            nome.textContent = cursiva ? texto : texto.toUpperCase();
            nome.setAttribute("fill", estado.linha);
            nome.setAttribute("font-family", cursiva ? "'Great Vibes', cursive" : "'Josefin Sans', sans-serif");
            nome.setAttribute("font-weight", cursiva ? "400" : "600");
            nome.setAttribute("letter-spacing", cursiva ? "0" : "2");
            nome.setAttribute("font-size", tamanho.toFixed(1));
            nome.setAttribute("stroke", contraste(estado.linha) === "#ffffff" ? "rgba(255,255,255,.35)" : "rgba(0,0,0,.18)");
            nome.setAttribute("stroke-width", ".6");
            nome.setAttribute("paint-order", "stroke");
        }

        /* ---------- Resumo do pedido ---------- */

        function linhasDoResumo() {
            const p = PRODUTOS[produto];
            const extras = [];
            if (estado.alca) extras.push(p.alca);
            if (p.pingente && estado.pingente) extras.push("Pingente de coração");
            const nome = estado.nome.trim();

            const linhas = [["Modelo", p.nome + (p.pecas ? ", " + nomeDe(PECAS, estado.pecas) + " (" + COMPOSICAO[estado.pecas] + ")" : "")]];
            linhas.push(["Tamanho", nomeDe(TAMANHOS, estado.tamanho)]);
            linhas.push(["Tecido", nomeDe(ESTAMPAS, estado.estampa) + ", cor " + nomeDe(CORES_TECIDO, estado.tecido) +
                (estado.estampa !== "liso" ? ", estampa " + nomeDe(CORES_ESTAMPA, estado.corEstampa).toLowerCase() : "")]);
            linhas.push([p.fecho, nomeDe(CORES_FECHO, estado.fecho)]);
            linhas.push(["Forro", nomeDe(FORROS, estado.forro) + ", cor " + nomeDe(CORES_FORRO, estado.corForro)]);
            linhas.push(["Bordado", nome ? "“" + nome + "”, letra " + nomeDe(LETRAS, estado.letra).toLowerCase() + ", linha " + nomeDe(CORES_LINHA, estado.linha).toLowerCase() : "Sem bordado"]);
            linhas.push(["Extras", extras.length ? extras.join(" e ") : "Nenhum"]);
            return linhas;
        }

        function textoDoPedido() {
            const p = PRODUTOS[produto];
            return "Olá, Simone! Quero encomendar:\n\n" +
                p.nome + (p.artigo === "sua" ? " personalizada" : " personalizado") + "\n" +
                linhasDoResumo().slice(1).map((l) => "• " + l[0] + ": " + l[1]).join("\n") +
                "\n\n(Montei no site. Sei que a prévia é ilustrativa e que os detalhes são confirmados com você.)";
        }

        function atualizarResumo() {
            const p = PRODUTOS[produto];
            resumoTitulo.textContent = "Resumo " + (p.artigo === "sua" ? "da sua " : "do seu ") + p.nome;
            resumoLista.innerHTML = "";
            linhasDoResumo().forEach((l) => {
                const li = document.createElement("li");
                const b = document.createElement("b");
                b.textContent = l[0];
                const span = document.createElement("span");
                span.textContent = l[1];
                li.appendChild(b);
                li.appendChild(span);
                resumoLista.appendChild(li);
            });

            // Escolha atual ao lado do título de cada grupo
            const mostrar = {
                tamanho: nomeDe(TAMANHOS, estado.tamanho),
                pecas: nomeDe(PECAS, estado.pecas),
                estampa: nomeDe(ESTAMPAS, estado.estampa) + (estado.estampa !== "liso" ? " " + nomeDe(CORES_ESTAMPA, estado.corEstampa).toLowerCase() : ""),
                tecido: nomeDe(CORES_TECIDO, estado.tecido),
                fecho: nomeDe(CORES_FECHO, estado.fecho),
                forro: nomeDe(FORROS, estado.forro),
                nome: estado.nome.trim() ? estado.nome.trim().length + "/" + LIMITE_NOME : "",
                extras: ""
            };
            campos.querySelectorAll("[data-show]").forEach((el) => {
                el.textContent = mostrar[el.getAttribute("data-show")] || "";
            });

            // Sem número configurado, o WhatsApp abre pedindo para escolher o contato
            linkWhats.href = "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(textoDoPedido());
        }

        // Pulinho do desenho a cada escolha
        function pulinho() {
            svg.classList.remove("bump");
            void svg.getBoundingClientRect();
            svg.classList.add("bump");
        }

        function atualizar(animar) {
            atualizarDesenho();
            atualizarResumo();
            if (animar) pulinho();
        }

        /* ---------- Lendo as escolhas do formulário ---------- */

        function lerFormulario() {
            const f = form.elements;
            ["tamanho", "estampa", "corEstampa", "tecido", "fecho", "forro", "corForro", "linha", "letra"].forEach((k) => {
                if (f[k]) estado[k] = f[k].value;
            });
            if (f.pecas) estado.pecas = f.pecas.value;
            estado.nome = f.nome.value.slice(0, LIMITE_NOME);
            estado.alca = !!(f.alca && f.alca.checked);
            estado.pingente = !!(f.pingente && f.pingente.checked);
        }

        // Trocar de modelo dentro do ateliê, sem fechar a tela
        function trocarModelo(id) {
            if (!PRODUTOS[id] || id === produto) return;
            produto = id;
            estado = estados[id] || (estados[id] = estadoInicial());
            const p = PRODUTOS[id];
            titulo.innerHTML = "Personalize " + p.artigo + ' <span class="script">' + p.nome + "</span>";
            avisoCopia.textContent = "";
            montarCampos();
            montarDesenho();
            atualizar(true);
            if (history.replaceState) history.replaceState(null, "", "#personalizar-" + id);
            const marcado = campos.querySelector('input[name="modelo"]:checked');
            if (marcado) marcado.focus({ preventScroll: true });
        }

        form.addEventListener("change", (e) => {
            if (e.target.name === "modelo") {
                trocarModelo(e.target.value);
                buzz(8);
                return;
            }
            lerFormulario();
            atualizar(true);
            buzz(8);
        });

        // O nome atualiza a cada letra digitada (sem pulinho, para não distrair)
        form.addEventListener("input", (e) => {
            if (e.target.name !== "nome") return;
            lerFormulario();
            atualizar(false);
        });

        form.addEventListener("submit", (e) => e.preventDefault());

        /* ---------- Abrir e fechar o ateliê ---------- */

        // Enquanto o ateliê está aberto, o resto do site fica "inerte" (o teclado não sai da tela)
        function travarFundo(travar) {
            Array.prototype.forEach.call(document.body.children, (el) => {
                if (el !== studio && el.tagName !== "SCRIPT") el.inert = travar;
            });
        }

        function abrir(id, mudarEndereco) {
            if (!PRODUTOS[id]) return;
            produto = id;
            estado = estados[id] || (estados[id] = estadoInicial());

            const p = PRODUTOS[id];
            titulo.innerHTML = "Personalize " + p.artigo + ' <span class="script">' + p.nome + "</span>";
            avisoCopia.textContent = "";
            montarCampos();
            montarDesenho();
            atualizar(false);

            if (!aberto) {
                ultimoFoco = document.activeElement;
                studio.hidden = false;
                document.body.classList.add("studio-open");
                travarFundo(true);
                requestAnimationFrame(() => requestAnimationFrame(() => studio.classList.add("is-open")));
                aberto = true;
            }
            studioBody.scrollTop = 0;
            btnFechar.focus({ preventScroll: true });

            // Cria um endereço próprio (#personalizar-box): o botão "voltar" do celular fecha o ateliê
            if (mudarEndereco && location.hash !== "#personalizar-" + id) {
                abertoPeloSite = true;
                location.hash = "personalizar-" + id;
            }
        }

        function fechar(veioDoHistorico) {
            if (!aberto) return;
            aberto = false;
            studio.classList.remove("is-open");
            document.body.classList.remove("studio-open");
            travarFundo(false);
            setTimeout(() => {
                if (!aberto) studio.hidden = true;
            }, 500);

            if (!veioDoHistorico) {
                if (abertoPeloSite) {
                    abertoPeloSite = false;
                    history.back();
                } else if (history.replaceState) {
                    history.replaceState(null, "", "#modelos");
                }
            } else {
                abertoPeloSite = false;
            }
            if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus({ preventScroll: true });
        }

        // Qualquer elemento com data-product (card, botão "Personalizar", atalho) abre o ateliê daquele modelo
        document.addEventListener("click", (e) => {
            const alvo = e.target.closest("[data-product]");
            if (!alvo || studio.contains(alvo)) return;
            e.preventDefault();
            abrir(alvo.getAttribute("data-product"), true);
        });

        btnFechar.addEventListener("click", () => fechar(false));

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && aberto) fechar(false);
        });

        // Voltar/avançar do navegador abre ou fecha o ateliê
        window.addEventListener("hashchange", () => {
            const m = location.hash.match(/^#personalizar-(\w+)$/);
            if (m && PRODUTOS[m[1]]) {
                abrir(m[1], false);
            } else if (aberto) {
                fechar(true);
            }
        });

        btnRecomecar.addEventListener("click", () => {
            estados[produto] = estadoInicial();
            estado = estados[produto];
            montarCampos();
            atualizar(true);
            avisoCopia.textContent = "Escolhas apagadas. Comece de novo!";
        });


        // Se a página já abrir com #personalizar-..., o ateliê abre direto
        const inicial = location.hash.match(/^#personalizar-(\w+)$/);
        if (inicial && PRODUTOS[inicial[1]]) abrir(inicial[1], false);
    });
}
