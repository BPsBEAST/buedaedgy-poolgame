importScripts('engine.js');
onmessage=e=>postMessage(Pool.ai(e.data.s,e.data.level));
