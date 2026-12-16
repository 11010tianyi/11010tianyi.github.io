(function () {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var canvas = document.getElementById("sky");
    var scaleReadout = document.getElementById("scale-readout");
    var clock = document.getElementById("local-clock");
    var scales = [
        { exp: 26, label: "10²⁶ m · 可观测宇宙" },
        { exp: 21, label: "10²¹ m · 银河系" },
        { exp: 11, label: "10¹¹ m · 日地距离" },
        { exp: 7, label: "10⁷ m · 地球" },
        { exp: 3, label: "10³ m · 城市" },
        { exp: 0, label: "10⁰ m · 你在这里" }
    ];

    function paintSky() {
        if (!canvas || !canvas.getContext) return;
        var ctx = canvas.getContext("2d", { alpha: true });
        var stars = [];
        var width = 0;
        var height = 0;
        var dpr = 1;
        var running = true;
        var sweep = 0;

        function seed() {
            var count = Math.min(220, Math.round((width * height) / 14000));
            stars = [];
            for (var i = 0; i < count; i += 1) {
                stars.push({
                    x: Math.random(),
                    y: Math.random(),
                    r: Math.random() < 0.08 ? 1.6 : 0.6 + Math.random() * 0.8,
                    a: 0.25 + Math.random() * 0.7,
                    p: Math.random() * Math.PI * 2
                });
            }
        }

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = width + "px";
            canvas.style.height = height + "px";
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            seed();
        }

        function frame(time) {
            if (!running) return;
            ctx.clearRect(0, 0, width, height);
            var t = reduce ? 0 : time * 0.001;
            for (var i = 0; i < stars.length; i += 1) {
                var star = stars[i];
                var twinkle = reduce ? star.a : star.a * (0.65 + 0.35 * Math.sin(t * 1.4 + star.p));
                ctx.fillStyle = "rgba(214, 232, 255, " + twinkle.toFixed(3) + ")";
                ctx.beginPath();
                ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
                ctx.fill();
            }
            if (!reduce) {
                sweep = (sweep + 0.004) % (Math.PI * 2);
                var cx = width * 0.72;
                var cy = height * 0.28;
                ctx.strokeStyle = "rgba(124, 255, 203, 0.16)";
                ctx.lineWidth = 1;
                for (var ring = 1; ring <= 4; ring += 1) {
                    ctx.beginPath();
                    ctx.arc(cx, cy, 46 * ring, 0, Math.PI * 2);
                    ctx.stroke();
                }
                ctx.strokeStyle = "rgba(124, 255, 203, 0.55)";
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + Math.cos(sweep) * 184, cy + Math.sin(sweep) * 184);
                ctx.stroke();
            }
            if (!reduce) requestAnimationFrame(frame);
        }

        resize();
        if (reduce) frame(0);
        else requestAnimationFrame(frame);
        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", function () {
            if (reduce) return;
            if (document.hidden) running = false;
            else if (!running) {
                running = true;
                requestAnimationFrame(frame);
            }
        });
    }

    function tickClock() {
        if (!clock) return;
        var now = new Date();
        var time = new Intl.DateTimeFormat("zh-CN", {
            timeZone: "Asia/Shanghai",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23"
        }).format(now);
        clock.textContent = time + " 上海";
    }

    function tickScale() {
        if (!scaleReadout) return;
        if (reduce) {
            scaleReadout.textContent = scales[0].label;
            return;
        }
        var step = Math.floor(Date.now() / 1800) % scales.length;
        scaleReadout.textContent = scales[step].label;
        var marker = document.querySelector(".scale-marker");
        if (marker) marker.style.top = (step / (scales.length - 1)) * 100 + "%";
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener("click", function (event) {
            var id = anchor.getAttribute("href");
            if (!id || id === "#") return;
            var target = document.querySelector(id);
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        });
    });

    var buttons = document.querySelectorAll(".filter-btn");
    var groups = document.querySelectorAll("[data-group]");
    buttons.forEach(function (button) {
        button.addEventListener("click", function () {
            var filter = button.getAttribute("data-filter");
            buttons.forEach(function (item) {
                var selected = item === button;
                item.classList.toggle("active", selected);
                item.setAttribute("aria-pressed", selected ? "true" : "false");
            });
            groups.forEach(function (group) {
                group.hidden = filter !== "all" && group.getAttribute("data-group") !== filter;
            });
        });
    });

    paintSky();
    tickClock();
    tickScale();
    if (!reduce) {
        setInterval(tickClock, 1000);
        setInterval(tickScale, 1800);
    }
})();
