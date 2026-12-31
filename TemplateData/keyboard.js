// Phones: typing a name without the game being pushed up.
//
// On a phone Unity types through an HTML box of its own (MobileKeyboard.js: a white strip with
// an OK button, fixed to the bottom of the page). Focusing it opens the phone's keyboard, and the
// browser then scrolls the page (iOS) or shrinks it (some Android) so the box shows: the whole
// game slides up. Here the game stays where it is, under the keyboard, and only that box rides
// just above the keyboard, dressed like the game's own name slips (cream, edged in the ink).
var UshiKeyboard = (function () {
  var game = null;
  var box = null;
  var vk = navigator.virtualKeyboard;

  // The keyboard's height, where the browser says (Chrome on Android, with the keyboard laid
  // over the page); else from what the visual viewport lost.
  function keyboardTop() {
    var v = window.visualViewport;
    var bottom = v ? v.offsetTop + v.height : window.innerHeight;
    if (vk && vk.boundingRect && vk.boundingRect.height > 0) {
      bottom = Math.min(bottom, window.innerHeight - vk.boundingRect.height);
    }
    return bottom;
  }

  function place() {
    var v = window.visualViewport;
    // iOS scrolls the visual viewport up over the keyboard: the game moves back down with it, so
    // on screen it hasn't moved (the keyboard covers its foot instead).
    var top = v ? Math.max(0, v.offsetTop) : 0;
    if (game) game.style.transform = top > 0 ? "translateY(" + top + "px)" : "";
    if (box && box.parentNode) {
      var y = keyboardTop() - box.offsetHeight - 10;
      box.style.setProperty("top", Math.max(top + 10, y) + "px", "important");
    }
  }

  function dress(div) {
    box = div;
    div.classList.add("ushi-type");
    if (div.okButton) div.okButton.innerText = "決める";
    place();
    // The keyboard is still coming up: follow it until it settles.
    var frames = 0;
    (function follow() {
      place();
      if (++frames < 45 && box === div) requestAnimationFrame(follow);
    })();
  }

  function start(gameElement) {
    game = gameElement;
    if (vk) vk.overlaysContent = true;
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", place);
      window.visualViewport.addEventListener("scroll", place);
    }
    if (vk) vk.addEventListener("geometrychange", place);
    new MutationObserver(function (changes) {
      changes.forEach(function (change) {
        change.addedNodes.forEach(function (node) {
          if (node.nodeType === 1 && node.tagName === "DIV" && node.querySelector("input, textarea")) dress(node);
        });
        change.removedNodes.forEach(function (node) {
          if (node === box) {
            box = null;
            place();
          }
        });
      });
    }).observe(document.body, { childList: true });
  }

  return { start: start };
})();
