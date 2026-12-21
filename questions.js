(function(){
  var questions = [];
  for (var i = 0; i < 17; i++) {
    var p = (typeof globalThis !== "undefined" ? globalThis : window)["__QPART" + i];
    if (p) questions = questions.concat(p);
  }
  var topics = (typeof globalThis !== "undefined" ? globalThis : window).__TOPICS || [];
  (typeof globalThis !== "undefined" ? globalThis : window).FASTAPI_DATA = { topics: topics, questions: questions };
})();
