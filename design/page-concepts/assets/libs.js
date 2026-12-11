/* Loads gsap (+ plugins) and Lenis for the page concepts.
   Local copies from node_modules first, jsDelivr if the page is opened without them. */
(function () {
  var local = "../../node_modules/gsap/dist/", cdn = "https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/";
  var want = (document.currentScript && document.currentScript.dataset.plugins || "").split(/\s+/).filter(Boolean);
  var libs = [["gsap", "gsap.min.js"], ["ScrollTrigger", "ScrollTrigger.min.js"]];
  want.forEach(function (p) { libs.push([p, p + ".min.js"]); });
  function tag(src) { return '<script src="' + src + '"><\/script>'; }
  libs.forEach(function (l) {
    document.write(tag(local + l[1]));
    document.write("<script>window." + l[0] + "||document.write('<script src=\"" + cdn + l[1] + "\"><\\/script>')<\/script>");
  });
  document.write(tag("../../node_modules/lenis/dist/lenis.min.js"));
  document.write("<script>window.Lenis||document.write('<script src=\"https://cdn.jsdelivr.net/npm/lenis@1.3.26/dist/lenis.min.js\"><\\/script>')<\/script>");
})();
