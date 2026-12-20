# Meeting the Works III · Vincent van Gogh
# 與作品相遇 III・文森・梵谷

[Play at Jolly Chubby Studio](https://jollychubbystudio.com/meeting-the-works-03/) · [The Yellow Train](https://jollychubbystudio.com/meeting-the-works-03/#train) · [The Other Chair](https://jollychubbystudio.com/meeting-the-works-03/#chair) · [Download the offline edition](https://github.com/jaychtw/meeting-the-works-03/raw/refs/heads/main/Meeting-the-Works-III.html)

Two interpretations of the same painter. Open either cover first. The language button switches between English and Traditional Chinese without leaving a scene.

**I · The Yellow Train / 黃色列車**

Travel through ten paintings from the Dutch coast to the wheat fields of Auvers. A trip back to the Rhône happens in memory. Explore each work, follow the light to a keepsake and line up the gold diamond in the viewfinder. The full canvas appears when the viewpoint settles. The trip has no score requirement. Look into the water, then read the plaque under the self-portrait. Take home a ticket that records what you found.

從荷蘭海岸到奧維的麥田，穿過十幅畫，最後循著回憶回到隆河。途中可以收藏物件，或讓金色菱形對準取景框，欣賞畫作全貌。即使一件也沒收集，仍能抵達河岸。在展廳裡，試著讀讀自畫像下方的名牌。離開前，可以把旅程存成一張車票。

**II · The Other Chair / 對面的椅子**

Open the shutters for a guest. Arrange sunflowers, then see your still life beside another painter’s response. When he goes, decide what to leave behind. After the mirror comes a small portrait studio. Choose a chair, a wall, the light and the weather. Arrange up to four objects for someone you know. An empty chair is also a choice.

為朋友打開百葉窗，插一瓶向日葵。你親手布置的靜物畫會和另一位畫家的回應並列。等他走後，想想該把什麼留下。鏡子之後還有一間畫室。選好椅子、牆色、光線與天氣，再放上最多四件物品，為你掛念的人畫一幅肖像。椅子也可以空著。

## Play

Open `Meeting-the-Works-III.html` in a WebGL-capable browser for both stories offline. If building from source, run `node tools/pack.cjs` first. Serve the repository root for the hosted edition or open `lobby.html` over HTTP for the modular version. The entrance accepts `#train` and `#chair` for a direct start.

用支援 WebGL 的瀏覽器開啟完整版 HTML 檔即可離線遊玩。點「繁」可切換為繁體中文。兩篇分別儲存進度。若瀏覽器禁止本機儲存，關閉頁面後便不保留進度。

| Action | Pointer or touch | Keyboard |
| --- | --- | --- |
| Walk, step back | Hold the walking figure, swipe vertically | W and S or ↑ and ↓ |
| Look around | Drag the view, or hold a chevron | A and D or ← and → |
| Toggle automatic walking | Play or stop | Space on the scene |
| Collect or line up the view | Tap the object or the frame | E or F |
| Open a chapter, inspect the journal | Book | B |
| Prepare the bedroom, pick a flower, choose a prop | Tap a mark or a named control | Tab and Enter |
| Arrange flowers and objects | Drag each item | [ and ] to select, arrows to move |
| Turn around the chair | Drag empty space | 0 to centre, arrow keys when nothing is selected |
| Pause, mute, help | Pause, speaker, question mark | P, M, ? |
| Close a panel | Cross or return | Escape |

The pause panel includes reduced motion and replay controls. Replaying a walk keeps previously collected notes and frames. The studio and flower arrangement persist across chapter visits. A separate save for each story and shared preferences stay in browser storage when available. File location and browser settings can affect persistence.

The travel print is a 1560 × 2020 PNG. Flower and chair prints are 1800 × 2200 PNGs. Use the save link or the image’s own save menu. No upload, account, microphone, camera access or external service is needed.

## Build and test

Use Node 20 or later. There are no npm dependencies.

```sh
node tools/pack.cjs
node tests/logic.cjs
node tests/bundle.cjs
python3 -m http.server 8000 --bind 127.0.0.1
```

The offline build embeds every WebP, the furniture archive, the scripts, stylesheet, sources and license. A content security policy disallows network requests in that build. The hosted edition uses the same game with sharing tags from `press/share.html`. The original catalog art is in `press/`. The modular build loads local files from the repository.

The train uses a WebGL relief surface with independent near scenery, local movement for water, wheat and sky, and a Canvas 2D journal. In the room, Three.js draws the meshes with per-surface paint, directional light and an edge pass. Web Audio synthesizes a score and local ambience.

The editable furniture is in [Yellow-House.blend](artwork/Yellow-House.blend). [make.py](artwork/make.py) creates 21 grouped assemblies and an indexed `assets/studio.bin` archive. With Blender 5.3.1, `blender -b -t 4 -P artwork/make.py` rebuilds both files. Save any hand edits elsewhere before regenerating. Repack the HTML after source changes.

[Design](DESIGN.md) · [Paintings, letters and licenses](SOURCES.md) · [Review checks](CHECKS.md)
