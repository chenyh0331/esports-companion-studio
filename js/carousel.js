/* =========================================================
   carousel.js：玩家评价轮播
   功能：自动播放、圆点切换、左右按钮、悬停暂停、触摸滑动
   ========================================================= */
(function () {
    "use strict";

    var root = document.querySelector("[data-carousel]");
    if (!root) {
        return;
    }

    var track = root.querySelector(".slides");
    var slides = root.querySelectorAll(".slide");
    var dotsBox = root.querySelector(".dots");
    var prevBtn = root.querySelector(".arrow.prev");
    var nextBtn = root.querySelector(".arrow.next");

    if (!track || slides.length === 0) {
        return;
    }

    var index = 0;
    var timer = null;
    var AUTO_DELAY = 5200;

    // 生成圆点
    if (dotsBox) {
        slides.forEach(function (_, i) {
            var dot = document.createElement("button");
            dot.type = "button";
            dot.className = "dot" + (i === 0 ? " active" : "");
            dot.setAttribute("aria-label", "第 " + (i + 1) + " 条评价");
            dot.addEventListener("click", function () {
                go(i);
                restart();
            });
            dotsBox.appendChild(dot);
        });
    }

    function go(i) {
        index = (i + slides.length) % slides.length;
        track.style.transform = "translateX(-" + index * 100 + "%)";

        if (dotsBox) {
            dotsBox.querySelectorAll(".dot").forEach(function (d, k) {
                d.classList.toggle("active", k === index);
            });
        }
    }

    function next() {
        go(index + 1);
    }

    function prev() {
        go(index - 1);
    }

    function start() {
        timer = setInterval(next, AUTO_DELAY);
    }

    function stop() {
        clearInterval(timer);
        timer = null;
    }

    function restart() {
        stop();
        start();
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", function () {
            next();
            restart();
        });
    }
    if (prevBtn) {
        prevBtn.addEventListener("click", function () {
            prev();
            restart();
        });
    }

    // 鼠标悬停暂停，移开继续
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);

    // 触摸滑动切换
    var startX = 0;
    var moved = false;

    root.addEventListener("touchstart", function (e) {
        startX = e.touches[0].clientX;
        moved = false;
        stop();
    }, { passive: true });

    root.addEventListener("touchend", function (e) {
        var dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 46) {
            moved = true;
            if (dx < 0) {
                next();
            } else {
                prev();
            }
        }
        if (!moved) {
            start();
        }
    });

    // 键盘左右方向键
    document.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") {
            next();
            restart();
        } else if (e.key === "ArrowLeft") {
            prev();
            restart();
        }
    });

    start();
})();