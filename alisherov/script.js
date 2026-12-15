
const themeBtn = document.getElementById("themeBtn");

function applyTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);
    themeBtn.textContent = isDark ? "☀️" : "🌙";
}

// Saqlangan rejimni o'qish
let savedTheme = null;
try {
    savedTheme = localStorage.getItem("theme");
} catch (e) {}

applyTheme(savedTheme === "dark");

// Tugma bosilganda almashtirish va saqlash
themeBtn.addEventListener("click", function () {
    const isDark = !document.body.classList.contains("dark-mode");
    applyTheme(isDark);

    try {
        localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch (e) {}
});

// ===== CUSTOM CURSOR: neon iz =====
const cursorDot = document.querySelector(".cursor-dot");
const trailCanvas = document.getElementById("cursorTrail");

if (cursorDot && trailCanvas &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches) {

    const ctx = trailCanvas.getContext("2d");
    const TRAIL_LENGTH = 24;   // iz uzunligi
    const points = [];
    let mouseX = 0, mouseY = 0;
    let started = false;
    let width, height;

    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        width = window.innerWidth;
        height = window.innerHeight;
        trailCanvas.width = width * dpr;
        trailCanvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    document.addEventListener("mousemove", function (e) {
        mouseX = e.clientX;
        mouseY = e.clientY;

        if (!started) {
            started = true;
            for (let i = 0; i < TRAIL_LENGTH; i++) {
                points.push({ x: mouseX, y: mouseY });
            }
        }

        cursorDot.style.transform =
            "translate(" + mouseX + "px, " + mouseY + "px) translate(-50%, -50%)";
        cursorDot.classList.add("visible");
    });

    function drawTrail() {
        ctx.clearRect(0, 0, width, height);

        if (started) {
            points.push({ x: mouseX, y: mouseY });
            if (points.length > TRAIL_LENGTH) points.shift();

            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.shadowColor = "#00d4ff";
            ctx.shadowBlur = 12;

            for (let i = 1; i < points.length; i++) {
                const t = i / points.length;   // 0 (dum) -> 1 (bosh)
                ctx.strokeStyle = "rgba(0, 212, 255, " + (t * 0.7) + ")";
                ctx.lineWidth = t * 7;
                ctx.beginPath();
                ctx.moveTo(points[i - 1].x, points[i - 1].y);
                ctx.lineTo(points[i].x, points[i].y);
                ctx.stroke();
            }
        }

        requestAnimationFrame(drawTrail);
    }
    drawTrail();

    // Havola, tugma, kartalar ustida
    document.addEventListener("mouseover", function (e) {
        const interactive = e.target.closest("a, button, select, label, .course");
        const typing = e.target.closest("input, textarea");

        cursorDot.classList.toggle("hover", !!interactive);
        cursorDot.classList.toggle("hidden", !!typing);
        trailCanvas.style.opacity = typing ? "0" : "1";
    });

    // Bosganda kichrayadi
    document.addEventListener("mousedown", function () {
        cursorDot.classList.add("click");
    });
    document.addEventListener("mouseup", function () {
        cursorDot.classList.remove("click");
    });

    // Sahifadan chiqib ketsa yashirish
    document.addEventListener("mouseleave", function () {
        cursorDot.classList.remove("visible");
    });
}

const scrollElements = document.querySelectorAll(".scroll-anim");

const scrollObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
        }
    });
}, {
    threshold: 0.15
});

scrollElements.forEach(function(element) {
    scrollObserver.observe(element);
});

// ===== TELEGRAMGA YUBORISH =====
const BOT_TOKEN = "SIZNING_BOT_TOKENINGIZ";
const CHAT_ID = "SIZNING_CHAT_IDINGIZ";

const registerForm = document.getElementById("registerForm");
const submitBtn = document.getElementById("submitBtn");
const formMessage = document.getElementById("formMessage");

registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const data = new FormData(registerForm);

    const text =
        "🆕 Yangi ariza!\n\n" +
        "👤 Ism: " + data.get("ism") + "\n" +
        "📞 Telefon: " + data.get("telefon") + "\n" +
        "🎂 Yosh: " + data.get("yosh") + "\n" +
        "📚 Kurs: " + data.get("kurs") + "\n" +
        "🕐 Vaqt: " + data.get("vaqt") + "\n" +
        "💬 Izoh: " + (data.get("izoh") || "yo'q");

    submitBtn.disabled = true;
    submitBtn.textContent = "Yuborilmoqda...";
    formMessage.textContent = "";
    formMessage.className = "form-message";

    try {
        const response = await fetch(
            "https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ chat_id: CHAT_ID, text: text })
            }
        );

        if (!response.ok) throw new Error("Xatolik");

        formMessage.textContent = "✅ Rahmat! Arizangiz qabul qilindi, tez orada bog'lanamiz.";
        formMessage.classList.add("success");
        registerForm.reset();
    } catch (error) {
        formMessage.textContent = "❌ Xatolik yuz berdi. Iltimos, qayta urinib ko'ring yoki qo'ng'iroq qiling.";
        formMessage.classList.add("error");
    }

    submitBtn.disabled = false;
    submitBtn.textContent = "Ro'yxatdan o'tish";
});

// ===== TELEFON RAQAMI MASKASI (+998 90 123 45 67) =====
const phoneInput = document.getElementById("phoneInput");

phoneInput.addEventListener("input", function () {
    let digits = phoneInput.value.replace(/\D/g, "");

    if (!digits.startsWith("998")) digits = "998" + digits;
    digits = digits.substring(0, 12);

    let result = "+998";
    if (digits.length > 3)  result += " " + digits.substring(3, 5);
    if (digits.length > 5)  result += " " + digits.substring(5, 8);
    if (digits.length > 8)  result += " " + digits.substring(8, 10);
    if (digits.length > 10) result += " " + digits.substring(10, 12);

    phoneInput.value = result;
});
// ===== HERO: YOZUV EFFEKTI =====
const typedText = document.getElementById("typedText");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typedText && !reduceMotion) {
    const fullText = typedText.textContent.trim();
    const heading = typedText.parentElement;

    // Sarlavha balandligini oldindan saqlash (sahifa sakramasligi uchun)
    heading.style.minHeight = heading.offsetHeight + "px";
    typedText.textContent = "";

    let charIndex = 0;

    function typeNext() {
        if (charIndex < fullText.length) {
            typedText.textContent += fullText.charAt(charIndex);
            charIndex++;
            setTimeout(typeNext, 70);   // harflar orasidagi tezlik (ms)
        }
    }

    setTimeout(typeNext, 2400);          // boshlanishidan oldingi kutish
}


// ===== HERO: ZARRACHALI FON =====
const heroSection = document.getElementById("home");
const particleCanvas = document.getElementById("heroParticles");

if (heroSection && particleCanvas) {

    const pctx = particleCanvas.getContext("2d");
    const LINK_DIST = 120;      // ikki nuqta orasida chiziq paydo bo'lish masofasi
    const MOUSE_DIST = 130;     // kursor ta'sir qiladigan masofa
    const mouse = { x: null, y: null };

    let pw = 0, ph = 0;
    let particles = [];
    let running = false;
    let rafId = null;

    function createParticles() {
        const count = Math.min(90, Math.floor((pw * ph) / 11000));
        particles = [];

        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * pw,
                y: Math.random() * ph,
                vx: (Math.random() - 0.5) * 0.6,
                vy: (Math.random() - 0.5) * 0.6,
                r: Math.random() * 1.5 + 1
            });
        }
    }

    function resizeParticles() {
        const dpr = window.devicePixelRatio || 1;
        pw = heroSection.clientWidth;
        ph = heroSection.clientHeight;
        particleCanvas.width = pw * dpr;
        particleCanvas.height = ph * dpr;
        pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        createParticles();
    }

    function drawParticles() {
        pctx.clearRect(0, 0, pw, ph);

        // Harakat va nuqtalarni chizish
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > pw) p.vx *= -1;
            if (p.y < 0 || p.y > ph) p.vy *= -1;

            // Kursor yaqinlashsa nuqta chetga qochadi
            if (mouse.x !== null) {
                const dx = p.x - mouse.x;
                const dy = p.y - mouse.y;
                const dist = Math.hypot(dx, dy);

                if (dist < MOUSE_DIST && dist > 0) {
                    const force = (MOUSE_DIST - dist) / MOUSE_DIST;
                    p.x += (dx / dist) * force * 2.5;
                    p.y += (dy / dist) * force * 2.5;
                }
            }

            pctx.beginPath();
            pctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            pctx.fillStyle = "rgba(0, 212, 255, 0.85)";
            pctx.shadowColor = "#00d4ff";
            pctx.shadowBlur = 8;
            pctx.fill();
        }

        // Yaqin nuqtalarni chiziq bilan ulash
        pctx.shadowBlur = 0;
        pctx.lineWidth = 1;

        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.hypot(dx, dy);

                if (dist < LINK_DIST) {
                    const alpha = (1 - dist / LINK_DIST) * 0.5;
                    pctx.strokeStyle = "rgba(0, 212, 255, " + alpha + ")";
                    pctx.beginPath();
                    pctx.moveTo(particles[i].x, particles[i].y);
                    pctx.lineTo(particles[j].x, particles[j].y);
                    pctx.stroke();
                }
            }
        }
    }

    function loop() {
        if (!running) return;
        drawParticles();
        rafId = requestAnimationFrame(loop);
    }

    // Kursor hero ustida harakatlanganda
    heroSection.addEventListener("mousemove", function (e) {
        const rect = heroSection.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    heroSection.addEventListener("mouseleave", function () {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener("resize", resizeParticles);
    resizeParticles();

    if (reduceMotion) {
        // Harakatni xohlamaydigan foydalanuvchi uchun bitta statik kadr
        drawParticles();
    } else {
        // Hero ekranda ko'rinib turgandagina animatsiya ishlaydi (tezlik uchun)
        const heroObserver = new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) {
                if (!running) {
                    running = true;
                    loop();
                }
            } else {
                running = false;
                cancelAnimationFrame(rafId);
            }
        });
        heroObserver.observe(heroSection);
    }
}
// =========================================
// UMUMIY: harakatni cheklash sozlamasi
// =========================================
const motionOff = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;


// =========================================
// YUKLANISH EKRANI
// =========================================
const preloader = document.getElementById("preloader");

if (preloader) {
    const preText = document.getElementById("preloaderText");
    const preBar = document.getElementById("preloaderBar");

    const fullPre = [
        "> IT CENTER yuklanmoqda...",
        "> modullar ulanmoqda... [OK]",
        "> sayt tayyor!"
    ].join("\n");

    let preIndex = 0;
    let typingDone = false;
    let pageLoaded = document.readyState === "complete";
    let preHidden = false;

    function hidePreloader() {
        if (preHidden) return;
        preHidden = true;
        preloader.classList.add("hide");
        document.body.style.overflow = "";
        setTimeout(function () { preloader.remove(); }, 700);
    }

    function tryHide() {
        if (typingDone && pageLoaded) setTimeout(hidePreloader, 300);
    }

    if (motionOff) {
        hidePreloader();
    } else {
        document.body.style.overflow = "hidden";

        window.addEventListener("load", function () {
            pageLoaded = true;
            tryHide();
        });

        function typePre() {
            if (preIndex < fullPre.length) {
                preIndex++;
                preText.textContent = fullPre.slice(0, preIndex);
                preBar.style.width = Math.round((preIndex / fullPre.length) * 100) + "%";
                setTimeout(typePre, 22);   // yozish tezligi (ms)
            } else {
                typingDone = true;
                tryHide();
            }
        }
        typePre();

        // Xavfsizlik: nima bo'lganda ham 5 soniyadan keyin ochiladi
        setTimeout(hidePreloader, 5000);
    }
}


// =========================================
// KARTALARDA 3D TILT + YALTIRASH
// =========================================
if (finePointer && !motionOff) {

    const tiltCards = document.querySelectorAll(".course");
    const MAX_TILT = 12;   // egilish darajasi (gradus)

    tiltCards.forEach(function (card) {

        card.addEventListener("mouseenter", function () {
            card.style.transitionDelay = "0s";   // scroll kechikishini olib tashlash
            card.classList.add("tilting");
        });

        card.addEventListener("mousemove", function (e) {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const rotateY = (x / rect.width - 0.5) * 2 * MAX_TILT;
            const rotateX = (0.5 - y / rect.height) * 2 * MAX_TILT;

            card.style.transform =
                "perspective(800px) rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg) translateY(-8px)";
            card.style.setProperty("--mx", x + "px");
            card.style.setProperty("--my", y + "px");
        });

        card.addEventListener("mouseleave", function () {
            card.classList.remove("tilting");
            card.style.transform = "";
        });
    });
}


// =========================================
// MATRIX YOMG'IRI ("Biz haqimizda" bo'limi)
// =========================================
const matrixSection = document.getElementById("about");
const matrixCanvas = document.getElementById("matrixRain");

if (matrixSection && matrixCanvas) {

    if (motionOff) {
        matrixCanvas.style.display = "none";
    } else {

        const mctx = matrixCanvas.getContext("2d");
        const symbols = "01{}<>/;=()[]+*#$%&".split("");
        const fontSize = 16;

        let mw = 0, mh = 0;
        let drops = [];
        let mRunning = false;
        let mRaf = null;
        let lastFrame = 0;

        function resizeMatrix() {
            const dpr = window.devicePixelRatio || 1;
            mw = matrixSection.clientWidth;
            mh = matrixSection.clientHeight;
            matrixCanvas.width = mw * dpr;
            matrixCanvas.height = mh * dpr;
            mctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const cols = Math.floor(mw / fontSize);
            drops = [];
            for (let i = 0; i < cols; i++) {
                drops.push(Math.floor(Math.random() * -40));   // har xil vaqtda boshlanadi
            }
        }

        function drawMatrix() {
            // Eski belgilarni asta so'ndirish (fon shaffof qoladi)
            mctx.globalCompositeOperation = "destination-out";
            mctx.fillStyle = "rgba(0, 0, 0, 0.12)";
            mctx.fillRect(0, 0, mw, mh);

            mctx.globalCompositeOperation = "source-over";
            mctx.font = fontSize + "px monospace";
            mctx.fillStyle = "#00d4ff";

            for (let i = 0; i < drops.length; i++) {
                const ch = symbols[Math.floor(Math.random() * symbols.length)];
                const x = i * fontSize;
                const y = drops[i] * fontSize;

                if (y > 0) mctx.fillText(ch, x, y);

                if (y > mh && Math.random() > 0.975) drops[i] = 0;
                drops[i]++;
            }
        }

        function matrixLoop(time) {
            if (!mRunning) return;
            if (time - lastFrame > 55) {      // ~18 kadr/soniya, kompyuterni charchatmaydi
                drawMatrix();
                lastFrame = time;
            }
            mRaf = requestAnimationFrame(matrixLoop);
        }

        resizeMatrix();
        window.addEventListener("resize", resizeMatrix);

        // Faqat bo'lim ekranda ko'rinib turganda ishlaydi
        const matrixObserver = new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) {
                if (!mRunning) {
                    mRunning = true;
                    mRaf = requestAnimationFrame(matrixLoop);
                }
            } else {
                mRunning = false;
                cancelAnimationFrame(mRaf);
            }
        });
        matrixObserver.observe(matrixSection);
    }
}

// ===== HEADER: scroll qilinganda holatini o'zgartirish =====
const siteHeader = document.querySelector("header");

function updateHeaderState() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("scrolled", window.scrollY > 30);
}

window.addEventListener("scroll", updateHeaderState, { passive: true });
updateHeaderState();

// ===== TEPAGA QAYTISH TUGMASI =====
const toTopBtn = document.getElementById("toTopBtn");

if (toTopBtn) {
    function updateToTop() {
        toTopBtn.classList.toggle("show", window.scrollY > 400);
    }

    window.addEventListener("scroll", updateToTop, { passive: true });
    updateToTop();

    toTopBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// =========================================
// HERO: KOD MUHARRIRI (o'zi yoziladi va ishga tushadi)
// =========================================
(function () {
    const codeContent = document.getElementById("codeContent");
    const codeLines = document.getElementById("codeLines");
    const codeOutput = document.getElementById("codeOutput");
    const runBtn = document.getElementById("runBtn");

    if (!codeContent || !codeLines || !codeOutput || !runBtn) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const SOURCE = [
        "# IT CENTER: kelajak shu yerdan boshlanadi",
        "kurslar = [\"Web\", \"Python\", \"Kompyuter\"]",
        "",
        "for kurs in kurslar:",
        "    print(\"Salom,\", kurs, \"o'rganamiz!\")",
        "",
        "print(\"Siz ham qo'shiling!\")"
    ].join("\n");

    const OUTPUT = [
        "$ python main.py",
        "Salom, Web o'rganamiz!",
        "Salom, Python o'rganamiz!",
        "Salom, Kompyuter o'rganamiz!",
        "Siz ham qo'shiling!"
    ];

    function esc(s) {
        return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    // Python kodini bo'yash
    function highlight(src) {
        const re = /(#.*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|\b(for|in|if|else|def|return|import|from|while)\b|(\b\d+\b)|(\b[a-zA-Z_]\w*)(?=\()/g;
        let out = "";
        let last = 0;
        let m;

        while ((m = re.exec(src)) !== null) {
            out += esc(src.slice(last, m.index));

            if (m[1])      out += '<span class="tok-com">' + esc(m[1]) + "</span>";
            else if (m[2]) out += '<span class="tok-str">' + esc(m[2]) + "</span>";
            else if (m[3]) out += '<span class="tok-key">' + esc(m[3]) + "</span>";
            else if (m[4]) out += '<span class="tok-num">' + esc(m[4]) + "</span>";
            else if (m[5]) out += '<span class="tok-fn">'  + esc(m[5]) + "</span>";

            last = re.lastIndex;
        }

        return out + esc(src.slice(last));
    }

    function render(text) {
        codeContent.innerHTML = highlight(text);
        const count = text.split("\n").length;
        codeLines.textContent = Array.from({ length: count }, function (_, i) {
            return i + 1;
        }).join("\n");
    }

    // Natijani qatorma-qator chiqarish
    let running = false;

    function runOutput() {
        if (running) return;
        running = true;
        runBtn.disabled = true;
        codeOutput.textContent = "";

        if (reduce) {
            codeOutput.textContent = OUTPUT.join("\n");
            running = false;
            runBtn.disabled = false;
            return;
        }

        let i = 0;
        (function next() {
            if (i < OUTPUT.length) {
                codeOutput.textContent += (i ? "\n" : "") + OUTPUT[i];
                i++;
                setTimeout(next, 380);
            } else {
                running = false;
                runBtn.disabled = false;
            }
        })();
    }

    runBtn.addEventListener("click", runOutput);

    // Kodni harf-harf yozish
    function typeCode() {
        let i = 0;

        (function step() {
            i++;
            render(SOURCE.slice(0, i));

            if (i < SOURCE.length) {
                const ch = SOURCE.charAt(i - 1);
                const delay = ch === "\n" ? 220 : 30 + Math.random() * 35;
                setTimeout(step, delay);
            } else {
                setTimeout(runOutput, 500);
            }
        })();
    }

    if (reduce) {
        render(SOURCE);
        runOutput();
    } else {
        // Yuklanish ekrani va sarlavha yozilishidan keyin boshlanadi
        setTimeout(typeCode, 4600);
    }
})();

// =========================================
// INTERAKTIV TERMINAL
// =========================================
(function () {
    const termWin = document.getElementById("terminalWindow");
    const termBody = document.getElementById("terminalBody");
    const termOut = document.getElementById("terminalOutput");
    const termInput = document.getElementById("terminalInput");
    const termChips = document.getElementById("terminalChips");

    if (!termWin || !termBody || !termOut || !termInput) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const LINE_DELAY = reduce ? 0 : 40;
    const PROMPT = "guest@itcenter:~$";

    // ---------- MA'LUMOTLAR (shu yerni o'zingizga moslab o'zgartiring) ----------
    const DATA = {
        phone: "+998 93 873 33 87",
        address: "Andijon shahri",
        email: "azzokhiralisherov@gmail.com",
        schedule: ["09:00 - 11:00", "13:00 - 15:00", "15:00 - 17:00", "17:00 - 19:00"],
        courses: {
            web: {
                name: "Web dasturlash",
                text: "HTML, CSS va JavaScript orqali sayt yaratishni o'rganing."
            },
            python: {
                name: "Python dasturlash",
                text: "Python dasturlash tilini noldan o'rganing."
            },
            kompyuter: {
                name: "Kompyuter savodxonligi",
                text: "Kompyuter bilan ishlash ko'nikmalarini egallang."
            }
        }
    };

    // Qator oldidagi belgilar: @c = moviy, @g = yashil, @e = qizil, @m = xira
    const COMMANDS = {
        help: function () {
            return [
                "@c Mavjud buyruqlar:",
                "  help          buyruqlar ro'yxati",
                "  haqida        markaz haqida",
                "  kurslar       kurslar ro'yxati",
                "  kurs <nom>    kurs haqida (web, python, kompyuter)",
                "  vaqt          o'qish vaqtlari",
                "  narx          narxlar haqida",
                "  manzil        manzilimiz",
                "  telefon       telefon raqamimiz",
                "  email         elektron pochtamiz",
                "  royxat        ro'yxatdan o'tish formasiga o'tish",
                "  tema          kun / tun rejimini almashtirish",
                "  clear         ekranni tozalash",
                "@m Maslahat: Tab tugmasi buyruqni avtomatik to'ldiradi, ↑ oldingi buyruqni qaytaradi."
            ];
        },
        haqida: function () {
            return [
                "@c IT CENTER",
                "Zamonaviy axborot texnologiyalarini o'rgatuvchi o'quv markazi.",
                "Dasturlash, web dizayn va kompyuter savodxonligini o'rgatamiz."
            ];
        },
        kurslar: function () {
            return [
                "@c Bizning kurslar:",
                "  1. " + DATA.courses.web.name,
                "  2. " + DATA.courses.python.name,
                "  3. " + DATA.courses.kompyuter.name,
                "@m Batafsil: kurs web | kurs python | kurs kompyuter"
            ];
        },
        vaqt: function () {
            return ["@c Mavjud o'qish vaqtlari:"].concat(
                DATA.schedule.map(function (t) { return "  " + t; })
            );
        },
        narx: function () {
            return [
                "@c Narxlar",
                "Narxlar haqida ma'lumot olish uchun qo'ng'iroq qiling:",
                "  " + DATA.phone
            ];
        },
        manzil: function () {
            return ["@c Manzil:", "  " + DATA.address];
        },
        telefon: function () {
            return ["@c Telefon:", "  " + DATA.phone];
        },
        email: function () {
            return ["@c Email:", "  " + DATA.email];
        },
        royxat: function () {
            setTimeout(function () {
                const target = document.getElementById("register");
                if (target) target.scrollIntoView({ behavior: "smooth" });
            }, 700);
            return ["@g Ro'yxatdan o'tish bo'limiga o'tilmoqda..."];
        },
        tema: function () {
            const btn = document.getElementById("themeBtn");
            if (btn) btn.click();
            return [
                document.body.classList.contains("dark-mode")
                    ? "@g Tungi rejim yoqildi."
                    : "@g Kunduzgi rejim yoqildi."
            ];
        },

        // ---------- Hazil va yashirin buyruqlar ----------
        whoami: function () {
            return ["guest (IT CENTER mehmoni)"];
        },
        ls: function () {
            return ["kurslar/   haqida.txt   royxat.html   sir.txt"];
        },
        "cat sir.txt": function () {
            return ["@g Eng yaxshi dasturchilar ham bir paytlar 'Hello, World!' yozishdan boshlagan."];
        },
        date: function () {
            return [new Date().toLocaleString()];
        },
        hello: function () {
            return ["Salom! 👋 Buyruqlar uchun help deb yozing."];
        },
        python: function () {
            return [">>> print('Salom, IT CENTER!')", "Salom, IT CENTER!"];
        },
        "sudo hire me": function () {
            return [
                "[sudo] parol: ******",
                "@e Ruxsat berilmadi: avval bizning kurslarda o'qish kerak 😄",
                "@m Boshlash uchun: royxat"
            ];
        },
        "rm -rf /": function () {
            return ["@e Yo'q! Bu sayt sizlar uchun ishlab turibdi 🙂"];
        },
        exit: function () {
            return ["Terminal doim ochiq. Kurslarimizga yoziling! 🚀"];
        }
    };

    // Muqobil nomlar
    const ALIASES = {
        "?": "help",
        about: "haqida",
        courses: "kurslar",
        kurs: "kurslar",
        schedule: "vaqt",
        jadval: "vaqt",
        price: "narx",
        narxlar: "narx",
        address: "manzil",
        phone: "telefon",
        tel: "telefon",
        mail: "email",
        register: "royxat",
        theme: "tema",
        salom: "hello",
        cls: "clear"
    };

    // ---------- Chiqarish (navbat bilan, tartib buzilmasi uchun) ----------
    let queue = Promise.resolve();

    function enqueue(fn) {
        queue = queue.then(fn);
    }

    function sleep(ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }

    function scrollDown() {
        termBody.scrollTop = termBody.scrollHeight;
    }

    function addLine(text) {
        const line = document.createElement("div");
        line.className = "t-line";

        const m = /^@([cgem]) /.exec(text);
        if (m) {
            const map = { c: "t-cyan", g: "t-green", e: "t-err", m: "t-muted" };
            line.classList.add(map[m[1]]);
            text = text.slice(3);
        }

        line.textContent = text;   // textContent: foydalanuvchi matni xavfsiz
        termOut.appendChild(line);
        scrollDown();
    }

    function echo(raw) {
        const line = document.createElement("div");
        line.className = "t-line";

        const p = document.createElement("span");
        p.className = "t-prompt";
        p.textContent = PROMPT;

        const c = document.createElement("span");
        c.className = "t-cmd";
        c.textContent = raw;

        line.appendChild(p);
        line.appendChild(c);
        termOut.appendChild(line);
        scrollDown();
    }

    function printLines(lines) {
        enqueue(async function () {
            for (let i = 0; i < lines.length; i++) {
                addLine(lines[i]);
                if (LINE_DELAY) await sleep(LINE_DELAY);
            }
            scrollDown();
        });
    }

    // ---------- Buyruqni bajarish ----------
    function normalize(raw) {
        return raw.trim().toLowerCase()
            .replace(/[’‘`ʻʼ']/g, "")
            .replace(/\s+/g, " ");
    }

    function run(raw) {
        const cmd = normalize(raw);

        enqueue(function () { echo(raw); });
        if (!cmd) return;

        if (cmd === "clear" || cmd === "cls") {
            enqueue(function () { termOut.innerHTML = ""; });
            return;
        }

        // kurs <nom>
        if (cmd.indexOf("kurs ") === 0) {
            const arg = cmd.slice(5);
            const key = Object.keys(DATA.courses).find(function (k) {
                return arg.indexOf(k) === 0;
            });

            if (key) {
                printLines([
                    "@c " + DATA.courses[key].name,
                    DATA.courses[key].text,
                    "@m Yozilish uchun: royxat"
                ]);
            } else {
                printLines([
                    "@e Bunday kurs topilmadi: " + arg,
                    "@m Mavjud: kurs web | kurs python | kurs kompyuter"
                ]);
            }
            return;
        }

        const name = Object.prototype.hasOwnProperty.call(COMMANDS, cmd)
            ? cmd
            : ALIASES[cmd];

        if (name && Object.prototype.hasOwnProperty.call(COMMANDS, name)) {
            // Natija navbat kelganda hisoblansin (masalan tema buyrug'i uchun)
            enqueue(async function () {
                const lines = COMMANDS[name]();
                for (let i = 0; i < lines.length; i++) {
                    addLine(lines[i]);
                    if (LINE_DELAY) await sleep(LINE_DELAY);
                }
                scrollDown();
            });
        } else {
            printLines([
                "@e Buyruq topilmadi: " + raw.trim(),
                "@m Buyruqlar ro'yxati uchun help deb yozing."
            ]);
        }
    }

    // ---------- Klaviatura: Enter, ↑ ↓, Tab, Ctrl+L ----------
    const history = [];
    let historyIndex = 0;

    const completable = Object.keys(COMMANDS).concat(["kurs", "clear"]);

    termInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            const value = termInput.value;
            termInput.value = "";

            if (value.trim() && history[history.length - 1] !== value) {
                history.push(value);
            }
            historyIndex = history.length;
            run(value);

        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (historyIndex > 0) {
                historyIndex--;
                termInput.value = history[historyIndex];
            }

        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            if (historyIndex < history.length - 1) {
                historyIndex++;
                termInput.value = history[historyIndex];
            } else {
                historyIndex = history.length;
                termInput.value = "";
            }

        } else if (e.key === "Tab") {
            e.preventDefault();
            const typed = termInput.value.toLowerCase();
            if (!typed) return;

            const matches = completable.filter(function (c) {
                return c.indexOf(typed) === 0;
            });
            if (matches.length === 1) termInput.value = matches[0];

        } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
            e.preventDefault();
            run("clear");
        }
    });

    // Terminal ichiga bosganda yozish maydoniga o'tish
    termBody.addEventListener("click", function () {
        if (window.getSelection().toString() === "") {
            termInput.focus({ preventScroll: true });
        }
    });

    // Tugmalar (chips)
    if (termChips) {
        termChips.addEventListener("click", function (e) {
            const btn = e.target.closest("button[data-cmd]");
            if (btn) run(btn.getAttribute("data-cmd"));
        });
    }

    // Bo'lim ko'ringanda xush kelibsiz xabari (bir marta)
    const welcome = [
        "@c IT CENTER terminali v1.0",
        "Xush kelibsiz! Buyruqlar ro'yxati uchun @g help @c deb yozing.".replace(/@g |@c /g, ""),
        ""
    ];

    if ("IntersectionObserver" in window) {
        const welcomeObserver = new IntersectionObserver(function (entries, obs) {
            if (entries[0].isIntersecting) {
                printLines(welcome);
                obs.disconnect();
            }
        }, { threshold: 0.4 });

        welcomeObserver.observe(termWin);
    } else {
        printLines(welcome);
    }
})();