document.addEventListener("DOMContentLoaded", function () {
  let retryCount = 0;
  const maxRetries = 20;

  function checkFrappeReady() {
    if (
      typeof frappe !== "undefined" &&
      typeof frappe.after_ajax === "function"
    ) {
      frappe.after_ajax(function () {
        addLanguageDropdown();
      });
    } else {
      retryCount++;
      if (retryCount < maxRetries) {
        setTimeout(checkFrappeReady, 100);
      } else {
        console.error("Frappe library not loaded after multiple attempts");
      }
    }
  }

  function addLanguageDropdown() {
    const userDropdown = document.querySelector(".dropdown-navbar-user");
    if (!userDropdown) {
      retryCount++;
      if (retryCount < maxRetries) {
        setTimeout(addLanguageDropdown, 100);
      }
      return;
    }

    if (!document.querySelector(".navbar-language-dropdown")) {
      const currentLang = frappe.boot.user.language || "en";
      const langText = currentLang === "en" ? "EN" : "AR";

      const li = document.createElement("li");
      li.className = "dropdown navbar-language-dropdown";
      li.innerHTML = `
        <a class="dropdown-toggle" href="#" data-toggle="dropdown">
          🌐 ${langText}
        </a>
        <ul class="dropdown-menu">
          <li><a href="#" onclick="setLanguage('en')">English (EN)</a></li>
          <li><a href="#" onclick="setLanguage('ar')">العربية (AR)</a></li>
        </ul>
      `;

      userDropdown.parentNode.insertBefore(li, userDropdown);
    }
  }

  window.setLanguage = function (new_lang) {
    if (typeof frappe === "undefined" || !frappe.boot || !frappe.boot.user) {
      console.error("Frappe not available");
      return;
    }

    const current_lang = frappe.boot.user.language || "en";
    if (new_lang === current_lang) {
      frappe.msgprint({
        title: __("Info"),
        indicator: "blue",
        message: __("Language is already set to {0}", [
          current_lang.toUpperCase(),
        ]),
      });
      return;
    }

    // Show switching message immediately
    const lang_name = new_lang === "en" ? "English" : "Arabic";
    frappe.show_alert(
      {
        message: __("Switching to {0}...", [lang_name]),
        indicator: "orange",
      },
      5
    );

    const desk_theme = frappe.boot.user.desk_theme;
    const validThemes = ["Light", "Dark", "Automatic", "Blue"];

    const proceedWithUpdate = () => {
      updateLanguage(new_lang);
    };

    if (!validThemes.includes(desk_theme)) {
      frappe.call({
        method: "frappe.client.set_value",
        args: {
          doctype: "User",
          name: frappe.session.user,
          fieldname: "desk_theme",
          value: "Light",
        },
        callback: proceedWithUpdate,
      });
    } else {
      proceedWithUpdate();
    }
  };

  function updateLanguage(new_lang) {
    frappe.call({
      method: "frappe.client.set_value",
      args: {
        doctype: "User",
        name: frappe.session.user,
        fieldname: "language",
        value: new_lang,
      },
      callback: () => {
        // Show final confirmation before reload
        const lang_name = new_lang === "en" ? "English" : "Arabic";
        frappe.show_alert(
          {
            message: __("Switched to {0}", [lang_name]),
            indicator: "green",
          },
          3
        );

        // Give user time to see the message before reload
        setTimeout(() => location.reload(), 1000);
      },
    });
  }

  checkFrappeReady();
});
