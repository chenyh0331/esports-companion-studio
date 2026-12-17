/* =========================================================
   form.js：预约表单实时校验
   规则：姓名 2-12 字；手机号 1[3-9]xxxxxxxxx；套餐必选；需求不少于 10 字
   说明：纯前端校验，提交后仅做演示提示，不真实发送数据
   ========================================================= */
(function () {
    "use strict";

    var form = document.querySelector("#bookingForm");
    if (!form) {
        return;
    }

    var okBox = form.querySelector(".form-ok");

    var rules = {
        name: function (v) {
            if (!v) return "请填写称呼";
            if (v.length < 2) return "称呼至少 2 个字";
            if (v.length > 12) return "称呼最多 12 个字";
            return "";
        },
        phone: function (v) {
            if (!v) return "请填写手机号";
            if (!/^1[3-9]\d{9}$/.test(v)) return "手机号格式不正确，应为 11 位数字";
            return "";
        },
        plan: function (v) {
            if (!v) return "请选择想预约的套餐";
            return "";
        },
        contact: function (v) {
            if (!v) return "请填写微信号或游戏 ID，方便我们联系你";
            return "";
        },
        message: function (v) {
            if (!v) return "简单说说你的需求吧";
            if (v.length < 10) return "再多写一点（至少 10 个字），方便匹配陪玩师";
            if (v.length > 300) return "最多 300 个字";
            return "";
        }
    };

    function fieldOf(name) {
        return form.querySelector('[name="' + name + '"]');
    }

    function setError(name, text) {
        var input = fieldOf(name);
        if (!input) return;
        var wrap = input.closest(".field");
        var msg = wrap ? wrap.querySelector(".msg") : null;

        if (wrap) {
            wrap.classList.toggle("error", !!text);
        }
        if (msg) {
            msg.textContent = text || "";
        }
    }

    function check(name) {
        var input = fieldOf(name);
        if (!input) return true;
        var value = input.value.trim();
        var err = rules[name] ? rules[name](value) : "";
        setError(name, err);
        return !err;
    }

    // 失焦校验 + 输入时清除错误
    Object.keys(rules).forEach(function (name) {
        var input = fieldOf(name);
        if (!input) return;

        input.addEventListener("blur", function () {
            check(name);
        });

        input.addEventListener("input", function () {
            var wrap = input.closest(".field");
            if (wrap && wrap.classList.contains("error")) {
                check(name);
            }
            if (okBox) {
                okBox.classList.remove("show");
            }
        });

        input.addEventListener("change", function () {
            check(name);
        });
    });

    // 字数统计
    var textarea = fieldOf("message");
    var countBox = form.querySelector("[data-char-count]");
    if (textarea && countBox) {
        textarea.addEventListener("input", function () {
            countBox.textContent = textarea.value.length;
        });
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        var allOk = Object.keys(rules).every(function (name) {
            return check(name);
        });

        if (!allOk) {
            // 定位到第一个错误项
            var firstErr = form.querySelector(".field.error input, .field.error select, .field.error textarea");
            if (firstErr) {
                firstErr.focus({ preventScroll: true });
                firstErr.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            return;
        }

        var submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "提交中…";
        }

        // 模拟提交（课程作业演示，不含后端）
        setTimeout(function () {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = "提交预约";
            }
            if (okBox) {
                okBox.classList.add("show");
                okBox.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            form.reset();
            form.querySelectorAll(".field").forEach(function (f) {
                f.classList.remove("error");
            });
            if (countBox) {
                countBox.textContent = "0";
            }
        }, 900);
    });

    // 支持从价目页带参数跳转：contact.html?plan=xxx 自动选中套餐
    var params = new URLSearchParams(window.location.search);
    var planValue = params.get("plan");
    var planSelect = fieldOf("plan");

    if (planValue && planSelect) {
        Array.prototype.forEach.call(planSelect.options, function (opt) {
            if (opt.value === planValue) {
                planSelect.value = planValue;
            }
        });
    }
})();