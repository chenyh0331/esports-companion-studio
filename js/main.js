/* =========================================================
   main.js：全站公共交互脚本
   包含：导航吸顶与阅读进度、移动端菜单、滚动进场动画、
        数字滚动、返回顶部、卡片 3D 倾斜、图片灯箱、光标光晕
   作者：陈煜华
   ========================================================= */
(function () {
    "use strict";

    /* ---------- 1. 导航吸顶 + 阅读进度条 + 返回顶部显隐 ---------- */
    var header = document.querySelector(".site-header");
    var progress = document.querySelector(".progress-bar");
    var backTop = document.querySelector(".back-top");

    function handleScroll() {
        var y = window.pageYOffset || document.documentElement.scrollTop;

        // 滚过一屏的 1/20 后给导航加背景
        if (header) {
            header.classList.toggle("is-scrolled", y > 30);
        }
        // 阅读进度
        if (progress) {
            var total = document.documentElement.scrollHeight - window.innerHeight;
            var percent = total > 0 ? (y / total) * 100 : 0;
            progress.style.width = Math.min(percent, 100) + "%";
        }
        // 返回顶部按钮
        if (backTop) {
            backTop.classList.toggle("show", y > 480);
        }
    }

    // 用 requestAnimationFrame 节流，避免滚动时频繁重排
    var ticking = false;
    window.addEventListener("scroll", function () {
        if (!ticking) {
            window.requestAnimationFrame(function () {
                handleScroll();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
    handleScroll();

    /* ---------- 2. 移动端汉堡菜单 ---------- */
    var menuBtn = document.querySelector(".menu-toggle");
    var navList = document.querySelector(".nav-list");

    if (menuBtn && navList) {
        menuBtn.addEventListener("click", function () {
            var opened = navList.classList.toggle("open");
            menuBtn.classList.toggle("open", opened);
            menuBtn.setAttribute("aria-expanded", opened ? "true" : "false");
        });

        // 点击导航项后自动收起
        navList.addEventListener("click", function (e) {
            if (e.target.tagName === "A") {
                navList.classList.remove("open");
                menuBtn.classList.remove("open");
            }
        });

        // 窗口变宽时复位
        window.addEventListener("resize", function () {
            if (window.innerWidth > 980) {
                navList.classList.remove("open");
                menuBtn.classList.remove("open");
            }
        });
    }

    /* ---------- 3. 滚动进场动画（IntersectionObserver） ---------- */
    var revealItems = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window && revealItems.length) {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

        revealItems.forEach(function (el) {
            revealObserver.observe(el);
        });
    } else {
        // 老浏览器直接显示
        revealItems.forEach(function (el) {
            el.classList.add("in");
        });
    }

    /* ---------- 4. 数字滚动计数 ---------- */
    function countUp(el) {
        var target = parseFloat(el.getAttribute("data-count"));
        var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
        var duration = 1700;
        var start = performance.now();

        if (isNaN(target)) {
            return;
        }

        function frame(now) {
            var p = Math.min((now - start) / duration, 1);
            // easeOutCubic 缓动，结尾更自然
            var eased = 1 - Math.pow(1 - p, 3);
            var value = target * eased;

            el.textContent = decimals > 0
                ? value.toFixed(decimals)
                : Math.round(value).toLocaleString("en-US");

            if (p < 1) {
                requestAnimationFrame(frame);
            } else {
                el.textContent = decimals > 0
                    ? target.toFixed(decimals)
                    : Math.round(target).toLocaleString("en-US");
            }
        }
        requestAnimationFrame(frame);
    }

    var counters = document.querySelectorAll("[data-count]");
    if ("IntersectionObserver" in window && counters.length) {
        var countObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    countUp(entry.target);
                    countObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.6 });

        counters.forEach(function (el) {
            countObserver.observe(el);
        });
    }

    /* ---------- 5. 返回顶部 ---------- */
    if (backTop) {
        backTop.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    /* ---------- 6. 陪玩师卡片 3D 倾斜 + 光感 ---------- */
    var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (canHover) {
        document.querySelectorAll("[data-tilt]").forEach(function (card) {
            var max = 9; // 最大倾角

            card.addEventListener("mousemove", function (e) {
                var rect = card.getBoundingClientRect();
                var px = (e.clientX - rect.left) / rect.width - 0.5;
                var py = (e.clientY - rect.top) / rect.height - 0.5;

                card.style.transform =
                    "perspective(900px) rotateY(" + (px * max).toFixed(2) + "deg)" +
                    " rotateX(" + (-py * max).toFixed(2) + "deg) translateY(-6px)";
            });

            card.addEventListener("mouseleave", function () {
                card.style.transform = "";
            });
        });
    }

    /* ---------- 7. 图片灯箱 ---------- */
    var lb = document.querySelector(".lightbox");

    if (!lb) {
        lb = document.createElement("div");
        lb.className = "lightbox";
        lb.innerHTML =
            '<button class="lb-close" type="button" aria-label="关闭">✕</button>' +
            '<img alt="预览图">' +
            '<p class="lb-cap"></p>';
        document.body.appendChild(lb);
    }

    var lbImg = lb.querySelector("img");
    var lbCap = lb.querySelector(".lb-cap");
    var lbClose = lb.querySelector(".lb-close");

    function openLightbox(src, cap) {
        lbImg.setAttribute("src", src);
        lbCap.textContent = cap || "";
        lb.classList.add("show");
        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        lb.classList.remove("show");
        document.body.style.overflow = "";
    }

    document.querySelectorAll("[data-lightbox]").forEach(function (item) {
        item.addEventListener("click", function () {
            var src = item.getAttribute("data-lightbox");
            var cap = item.getAttribute("data-caption") || "";
            openLightbox(src, cap);
        });
    });

    if (lbClose) {
        lbClose.addEventListener("click", closeLightbox);
    }
    // 点击遮罩关闭
    lb.addEventListener("click", function (e) {
        if (e.target === lb) {
            closeLightbox();
        }
    });
    // Esc 关闭
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && lb.classList.contains("show")) {
            closeLightbox();
        }
    });

    /* ---------- 8. 鼠标跟随光晕（仅精确指针设备） ---------- */
    if (canHover) {
        var glow = document.createElement("div");
        glow.className = "cursor-glow";
        document.body.appendChild(glow);

        var gx = 0, gy = 0, cx = 0, cy = 0;

        document.addEventListener("mousemove", function (e) {
            gx = e.clientX;
            gy = e.clientY;
            glow.style.opacity = "1";
        });

        // 缓动跟随，避免生硬
        (function loop() {
            cx += (gx - cx) * 0.12;
            cy += (gy - cy) * 0.12;
            glow.style.transform = "translate(" + cx + "px," + cy + "px) translate(-50%,-50%)";
            requestAnimationFrame(loop);
        })();
    }

    /* ---------- 9. 年份自动更新 ---------- */
    document.querySelectorAll("[data-year]").forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });
})();