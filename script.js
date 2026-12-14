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
        // bolinhas clicáveis: cada uma leva ao seu card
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

        cards.forEach((card) => {
            card.addEventListener("click", () => {
                if (!isMobile.matches) return;
                const svg = card.querySelector(".pic svg");
                if (!svg.animate) return;
                svg.animate([
                    { transform: "scale(1.08) rotate(-3deg)" },
                    { transform: "scale(1.15) rotate(5deg)" },
                    { transform: "scale(1.08) rotate(-3deg)" }
                ], { duration: 400, easing: "ease-out" });
                buzz();
            });
        });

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
}