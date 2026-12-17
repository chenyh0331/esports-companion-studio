/* =========================================================
   filter.js：陪玩师分类筛选
   用法：按钮 .filter-btn[data-filter]，卡片 .p-card[data-cat]
   ========================================================= */
(function () {
    "use strict";

    var bar = document.querySelector(".filter-bar");
    if (!bar) {
        return;
    }

    var buttons = bar.querySelectorAll(".filter-btn");
    var cards = document.querySelectorAll(".p-card[data-cat]");
    var counter = document.querySelector("[data-result-count]");

    function apply(filter) {
        var shown = 0;

        cards.forEach(function (card) {
            var cats = card.getAttribute("data-cat").split(/\s+/);
            var hit = filter === "all" || cats.indexOf(filter) !== -1;

            card.classList.toggle("is-hidden", !hit);
            card.classList.remove("fade-in");

            if (hit) {
                shown++;
                // 触发一次重排，让动画重新播放
                void card.offsetWidth;
                card.classList.add("fade-in");
            }
        });

        if (counter) {
            counter.textContent = shown;
        }
    }

    buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            buttons.forEach(function (b) {
                b.classList.remove("active");
            });
            btn.classList.add("active");
            apply(btn.getAttribute("data-filter"));
        });
    });

    // 首次进入显示全部
    apply("all");
})();