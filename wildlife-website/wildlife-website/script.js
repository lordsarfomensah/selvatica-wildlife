/* =========================================================
   WILDLIFE website - script.js
   Used by: index.html, login.html, signup.html

   Features
   1. Menu toggle        (phone menu opens and closes)
   2. Animal filter      (All / Carnivores / Herbivores)
   3. Form validation    (login and create-account forms)
   4. Safe PIN check     (4 digits, easy PINs are rejected)

   Nothing typed into the forms is saved or sent anywhere.
   ========================================================= */

(function () {
    "use strict";

    /* ---------------------------------------------------------
       1. MENU TOGGLE
       --------------------------------------------------------- */
    var menuButton = document.querySelector(".menu-toggle");
    var menu = document.getElementById("main-nav");

    if (menuButton && menu) {
        var setMenu = function (open) {
            menu.classList.toggle("open", open);
            menuButton.setAttribute("aria-expanded", String(open));
        };

        // Click the hamburger button: open or close
        menuButton.addEventListener("click", function () {
            setMenu(!menu.classList.contains("open"));
        });

        // Click a menu link: close the menu
        menu.addEventListener("click", function (event) {
            if (event.target.closest("a")) {
                setMenu(false);
            }
        });

        // Press Escape: close the menu
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && menu.classList.contains("open")) {
                setMenu(false);
                menuButton.focus();
            }
        });

        // Screen becomes wide (desktop): reset the menu
        window.matchMedia("(min-width: 721px)").addEventListener("change", function (event) {
            if (event.matches) {
                setMenu(false);
            }
        });
    }

    /* ---------------------------------------------------------
       2. ANIMAL FILTER
       --------------------------------------------------------- */
    var filterBar = document.querySelector(".filter-bar");

    if (filterBar) {
        var filterButtons = filterBar.querySelectorAll(".filter-btn");
        var animalCards = document.querySelectorAll(".animal-card");
        var filterStatus = document.getElementById("filter-status");

        var applyFilter = function (category) {
            var shown = 0;

            animalCards.forEach(function (card) {
                var matches = category === "all" || card.getAttribute("data-category") === category;
                card.hidden = !matches;
                if (matches) {
                    shown++;
                }
            });

            filterButtons.forEach(function (button) {
                var active = button.getAttribute("data-filter") === category;
                button.setAttribute("aria-pressed", String(active));
            });

            if (filterStatus) {
                filterStatus.textContent = "Showing " + shown + " of " + animalCards.length + " animals";
            }
        };

        filterBar.addEventListener("click", function (event) {
            var button = event.target.closest(".filter-btn");
            if (button) {
                applyFilter(button.getAttribute("data-filter"));
            }
        });

        applyFilter("all");
    }

    /* ---------------------------------------------------------
       3 and 4. FORM VALIDATION + SAFE PIN
       --------------------------------------------------------- */
    var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var NAME_PATTERN = /^\p{L}[\p{L}' .-]*$/u;

    // PINs that are too easy to guess
    var COMMON_PINS = ["1212", "1122", "1313", "2580", "6969", "1004", "2000", "1010", "2020"];

    function isWeakPin(pin) {
        if (/^(\d)\1{3}$/.test(pin)) {
            return true; // 0000, 1111, 7777 ...
        }
        if ("0123456789".indexOf(pin) !== -1 || "9876543210".indexOf(pin) !== -1) {
            return true; // 1234, 4567, 4321 ...
        }
        return COMMON_PINS.indexOf(pin) !== -1;
    }

    // Each rule returns an error message, or "" when the value is fine.
    var rules = {
        fullname: function (value) {
            value = value.trim();
            if (value === "") {
                return "Please enter your full name.";
            }
            if (value.length < 2) {
                return "Your name must have at least 2 characters.";
            }
            if (!NAME_PATTERN.test(value)) {
                return "Use letters only (spaces, dots, hyphens and apostrophes are fine).";
            }
            return "";
        },

        email: function (value) {
            value = value.trim();
            if (value === "") {
                return "Please enter your email address.";
            }
            if (!EMAIL_PATTERN.test(value)) {
                return "Enter a valid email address, like name@example.com.";
            }
            return "";
        },

        password: function (value, mode) {
            if (value === "") {
                return mode === "signup" ? "Please create a password." : "Please enter your password.";
            }
            if (mode === "signup") {
                if (value.length < 8) {
                    return "Your password must have at least 8 characters.";
                }
                if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
                    return "Your password needs at least one letter and one number.";
                }
            }
            return "";
        },

        pin: function (value, mode) {
            if (value === "") {
                return mode === "signup" ? "Please create a 4-digit PIN." : "Please enter your PIN.";
            }
            if (!/^\d{4}$/.test(value)) {
                return "Your PIN must be exactly 4 digits.";
            }
            if (mode === "signup" && isWeakPin(value)) {
                return "That PIN is too easy to guess. Avoid repeats (1111) and runs (1234).";
            }
            return "";
        }
    };

    function showError(input, message) {
        var errorBox = document.getElementById(input.id + "-error");
        if (errorBox) {
            errorBox.textContent = message;
        }
        input.classList.toggle("invalid", message !== "");
        if (message !== "") {
            input.setAttribute("aria-invalid", "true");
        } else {
            input.removeAttribute("aria-invalid");
        }
        return message === "";
    }

    document.querySelectorAll("form[data-form]").forEach(function (form) {
        var mode = form.getAttribute("data-form"); // "login" or "signup"
        var message = form.querySelector(".form-message");
        var fields = {};

        ["fullname", "email", "password", "pin"].forEach(function (name) {
            if (form.elements[name]) {
                fields[name] = form.elements[name];
            }
        });

        function check(name) {
            var input = fields[name];
            return showError(input, rules[name](input.value, mode));
        }

        Object.keys(fields).forEach(function (name) {
            var input = fields[name];

            // PIN box accepts digits only, maximum 4
            if (name === "pin") {
                input.addEventListener("input", function () {
                    input.value = input.value.replace(/\D/g, "").slice(0, 4);
                });
            }

            // Check a field when the person leaves it (only if something was typed)
            input.addEventListener("blur", function () {
                if (input.value !== "") {
                    check(name);
                }
            });

            // After an error, re-check while typing so the error clears quickly
            input.addEventListener("input", function () {
                if (input.classList.contains("invalid")) {
                    check(name);
                }
            });
        });

        form.addEventListener("submit", function (event) {
            event.preventDefault();

            var firstInvalid = null;
            Object.keys(fields).forEach(function (name) {
                if (!check(name) && firstInvalid === null) {
                    firstInvalid = fields[name];
                }
            });

            if (message) {
                message.hidden = true;
            }

            if (firstInvalid) {
                firstInvalid.focus();
                return;
            }

            // All fields are valid. There is no server yet, so nothing is sent or saved.
            if (message) {
                message.textContent =
                    mode === "signup"
                        ? "Your details look good. This is a demo, so no account was created."
                        : "Your details look good. This is a demo, so no real sign-in happened.";
                message.hidden = false;
            }
            form.reset();
        });
    });
})();
