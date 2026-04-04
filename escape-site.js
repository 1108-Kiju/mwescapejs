(function () {
  "use strict";

  var DEFAULT_TARGET_SITE = "https://enpedia.org";
  var STYLE_ID = "mwescape-site-style";
  var TEXT = {
    targetSite: "\u79fb\u5165\u5148: ",
    warning: "Warning: \u5c65\u6b74 may be partial. Show full history before \u79fb\u5165.",
    showAllHistory: "\u3053\u306e\u30da\u30fc\u30b8\u306e\u5168\u5c65\u6b74\u3092\u8868\u793a\u3059\u308b",
    openEdit: "\u79fb\u5165\u7528\u7de8\u96c6\u753b\u9762\u3092\u958b\u304f",
    openRaw: "\u5143\u30da\u30fc\u30b8\u306e\u30bd\u30fc\u30b9\u3092\u8868\u793a",
    showInfo: "\u79fb\u5165\u60c5\u5831\u3092\u8868\u793a",
    hideInfo: "\u79fb\u5165\u60c5\u5831\u3092\u9589\u3058\u308b",
    unknown: "\u4e0d\u660e",
    unknownTime: "\u4e0d\u660e\u306a\u6642\u523b",
    summaryAuthors: "\u57f7\u7b46\u8005",
    prompt: "\u4ee5\u4e0b\u3092\u78ba\u8a8d\u3057\u3066\u304b\u3089\u79fb\u5165\u3057\u3066\u304f\u3060\u3055\u3044\u3002",
    line1Prefix: "\u3053\u306e\u30da\u30fc\u30b8\u306f [[jawp:",
    line1Middle: "]] \u306e ",
    line1Suffix: " \u306e\u7248\u3088\u308a\u79fb\u5165\u3057\u307e\u3057\u305f\u3002",
    authorsPrefix: "\u57f7\u7b46\u8005: ",
    orderNote: "\uff08\u9806\u4e0d\u540c\uff09",
    reviseNeeded: "\u6539\u7a3f\u4f59\u5730: \u3042\u308a",
    transferNeeded: "\u8ee2\u5199\u8981\u5426: \u3042\u308a",
    end: "\u4ee5\u4e0a"
  };

  var styles = [
    ".mwescape-container { border: 1px solid #ccc; padding: 10px; background-color: #f9f9f9; border-radius: 5px; }",
    ".mwescape-button { display: block; width: 100%; color: #fff; background-color: #a2a9b1; border: none; padding: 8px; text-align: center; font-size: 13px; margin: 5px 0; border-radius: 5px; cursor: pointer; }",
    ".mwescape-button:hover { background-color: #0056b3; }",
    ".mwescape-hidden { display: none; }",
    ".mwescape-note { color: red; font-size: 15px; }",
    ".mwescape-content { white-space: pre-wrap; }"
  ].join("\n");

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }

    var styleEl = document.createElement("style");
    styleEl.id = STYLE_ID;
    styleEl.textContent = styles;
    document.head.appendChild(styleEl);
  }

  function isHistoryPage() {
    if (window.mw && mw.config && mw.config.get("wgAction") === "history") {
      return true;
    }
    return /[?&]action=history(?:&|$)/.test(window.location.href);
  }

  function getParamFromScriptSrc(paramName) {
    var sources = [];
    if (document.currentScript && document.currentScript.src) {
      sources.push(document.currentScript.src);
    }

    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i -= 1) {
      if (scripts[i].src) {
        sources.push(scripts[i].src);
      }
    }

    for (var j = 0; j < sources.length; j += 1) {
      try {
        var url = new URL(sources[j], window.location.href);
        var value = url.searchParams.get(paramName);
        if (value) {
          return value;
        }
      } catch (e) {
        // Ignore non-URL values.
      }
    }

    return "";
  }

  function resolveTargetSite() {
    var rawSite = "";

    if (typeof window.MW_ESCAPE_TARGET_SITE === "string" && window.MW_ESCAPE_TARGET_SITE.trim()) {
      rawSite = window.MW_ESCAPE_TARGET_SITE.trim();
    } else {
      rawSite = getParamFromScriptSrc("site") || getParamFromScriptSrc("target");
    }

    if (!rawSite) {
      return DEFAULT_TARGET_SITE;
    }

    var normalized = rawSite.trim();
    if (!/^https?:\/\//i.test(normalized)) {
      normalized = "https://" + normalized;
    }

    try {
      return new URL(normalized).origin;
    } catch (e) {
      return DEFAULT_TARGET_SITE;
    }
  }

  function createButton(text) {
    var button = document.createElement("button");
    button.type = "button";
    button.classList.add("mwescape-button");
    button.textContent = text;
    return button;
  }

  function collectUniqueUsers($) {
    var userSet = new Set();
    $(".mw-userlink").each(function () {
      var username = $(this).text().trim();
      if (username) {
        userSet.add(username);
      }
    });
    return Array.from(userSet);
  }

  function selectText(element) {
    var range = document.createRange();
    range.selectNodeContents(element);
    var selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  if (!window.jQuery) {
    return;
  }

  window.jQuery(function () {
    var $ = window.jQuery;

    if (!isHistoryPage() || !window.mw || !mw.config) {
      return;
    }

    injectStyle();

    var targetSite = resolveTargetSite();
    var pageName = mw.config.get("wgPageName") || "";
    var encodedPageName = encodeURIComponent(pageName);
    var latestTimestamp = $(".mw-changeslist-date").first().text().trim();
    var userList = collectUniqueUsers($).join("\u3001");

    var containerDiv = document.createElement("div");
    containerDiv.classList.add("mwescape-container");

    var targetNote = document.createElement("div");
    targetNote.classList.add("mwescape-note");
    targetNote.textContent = TEXT.targetSite + targetSite;
    containerDiv.appendChild(targetNote);

    var pagerElement = document.querySelector(".mw-pager-navigation-bar");
    if (pagerElement) {
      var noteDiv = document.createElement("div");
      noteDiv.textContent = TEXT.warning;
      noteDiv.classList.add("mwescape-note");
      containerDiv.appendChild(noteDiv);

      var showAllRevisionsButton = createButton(TEXT.showAllHistory);
      showAllRevisionsButton.addEventListener("click", function () {
        var historyUrl = "https://ja.wikipedia.org/w/index.php?title=" + encodedPageName + "&action=history&limit=5000";
        window.location.href = historyUrl;
      });
      containerDiv.appendChild(showAllRevisionsButton);
      containerDiv.appendChild(document.createElement("hr"));
    }

    var openEditButton = createButton(TEXT.openEdit);
    openEditButton.addEventListener("click", function () {
      var summary = "[[jawp:" + pageName + "]]\u306e" + (latestTimestamp || TEXT.unknownTime) + "\u306e\u7248\u3088\u308a\u79fb\u5165\u3002" + TEXT.summaryAuthors + ": " + (userList || TEXT.unknown);
      var editUrl = targetSite + "/w/index.php?title=" + encodedPageName + "&action=edit&summary=" + encodeURIComponent(summary);
      window.open(editUrl, "_blank");
    });
    containerDiv.appendChild(openEditButton);

    var openRawButton = createButton(TEXT.openRaw);
    openRawButton.addEventListener("click", function () {
      var rawUrl = "https://ja.wikipedia.org/w/index.php?title=" + encodedPageName + "&action=raw";
      window.open(rawUrl, "_blank");
    });
    containerDiv.appendChild(openRawButton);

    var buttonShow = createButton(TEXT.showInfo);
    var buttonHide = createButton(TEXT.hideInfo);
    buttonHide.classList.add("mwescape-hidden");

    var contentDiv = document.createElement("div");
    contentDiv.classList.add("mwescape-content", "mwescape-hidden");
    contentDiv.textContent = [
      TEXT.prompt,
      "",
      TEXT.line1Prefix + pageName + TEXT.line1Middle + (latestTimestamp || TEXT.unknownTime) + TEXT.line1Suffix,
      "",
      TEXT.authorsPrefix + (userList || TEXT.unknown) + TEXT.orderNote,
      "",
      TEXT.reviseNeeded,
      TEXT.transferNeeded,
      "",
      TEXT.end
    ].join("\n");

    function showContent() {
      contentDiv.classList.remove("mwescape-hidden");
      buttonShow.classList.add("mwescape-hidden");
      buttonHide.classList.remove("mwescape-hidden");
    }

    function hideContent() {
      contentDiv.classList.add("mwescape-hidden");
      buttonShow.classList.remove("mwescape-hidden");
      buttonHide.classList.add("mwescape-hidden");
    }

    buttonShow.addEventListener("click", showContent);
    buttonHide.addEventListener("click", hideContent);

    containerDiv.appendChild(buttonShow);
    containerDiv.appendChild(buttonHide);
    containerDiv.appendChild(contentDiv);

    document.addEventListener("keydown", function (event) {
      if (event.ctrlKey && event.key === "a" && !contentDiv.classList.contains("mwescape-hidden")) {
        event.preventDefault();
        selectText(contentDiv);
      }
    });

    var subtitleElement = document.querySelector("#mw-content-subtitle") || document.querySelector("#contentSub");
    if (!subtitleElement) {
      return;
    }

    subtitleElement.appendChild(containerDiv);
  });
})();