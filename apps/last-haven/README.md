# Last Haven

A phone-first, landscape browser prototype for a low-poly fantasy survival
strategy game. Blood owns the progression rules; a small WebGL host renders the
3D shelter, waves the watchtower banners, and provides touch controls.

## Build and play

From this directory, build the Blood game logic to WebAssembly:

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood build last_haven --target wasm32-unknown-unknown --emit cdylib -o web/game.wasm
```

Serve `web/` on localhost so the browser can load the Wasm module. Node.js is
the only server prerequisite:

```sh
node -e 'const h=require("node:http"),f=require("node:fs"),p=require("node:path"),r=p.resolve("web"),m={".html":"text/html",".css":"text/css",".js":"text/javascript",".wasm":"application/wasm"};h.createServer((q,s)=>{const u=new URL(q.url,"http://localhost"),name=u.pathname==="/"?"index.html":u.pathname.slice(1),file=p.resolve(r,name);if(!file.startsWith(r+p.sep)){s.writeHead(403).end();return}f.readFile(file,(e,b)=>{if(e){s.writeHead(404).end("Not found");return}s.writeHead(200,{"content-type":m[p.extname(file)]||"application/octet-stream"}).end(b)})}).listen(8000,"0.0.0.0",()=>console.log("Open http://localhost:8000"))'
```

Open `http://localhost:8000` on the computer, or use its local network address
on a phone connected to the same Wi-Fi. Drag with one finger to orbit the
shelter and pinch to zoom. Scavenge supplies, upgrade the watchtower, and rescue
Scout Rowan; Rowan's signal makes future supply runs more productive. Progress
is saved in browser storage.

This first slice covers one shelter and one rescue. Open-world exploration,
combat, allied shelters, and story chapters are future layers.

Run the game rules and progression tests with:

```sh
blood test game_tests.blood
```
