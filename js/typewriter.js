/* =========================================================
   typewriter.js：首屏打字机特效
   用法：<span class="typed-text" data-phrases="排位上分|语音开黑"></span>
   ========================================================= */
(function () {
    "use strict";

    var target = document.querySelector(".typed-text");
    if (!target) {
        return;
    }

    var words = (target.getAttribute("data-phrases") || "排位上分")
        .split("|")
        .filter(function (w) { return w.trim() !== ""; });

    if (!words.length) {
        return;
    }

    var caret = document.querySelector(".caret");
    var wordIndex = 0;
    var charIndex = 0;
    var deleting = false;

    var TYPE_SPEED = 130;    // 打字速度
    var DELETE_SPEED = 65;   // 删除速度
    var HOLD_TIME = 1400;    // 打完停顿时长

    function tick() {
        var word = words[wordIndex];

        if (!deleting) {
            charIndex++;
            target.textContent = word.slice(0, charIndex);

            if (charIndex === word.length) {
                deleting = true;
                setTimeout(tick, HOLD_TIME);
                return;
            }
            setTimeout(tick, TYPE_SPEED + Math.random() * 70);
        } else {
            charIndex--;
            target.textContent = word.slice(0, charIndex);

            if (charIndex === 0) {
                deleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                setTimeout(tick, 420);
                return;
            }
            setTimeout(tick, DELETE_SPEED);
        }
    }

    if (caret) {
        caret.style.opacity = "1";
    }
    setTimeout(tick, 700);
})();