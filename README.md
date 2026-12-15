# Window Playing · Vol. V
## 櫥窗玩趣 · 第五輯

**Clockwork works!** Five original tinplate robots on a walnut tabletop. Download [Window-Playing-V.html](./Window-Playing-V.html) with GitHub's Download raw file button and open it in a WebGL browser. Everything is embedded, including Three.js r128. The source version opens from index.html. No server or network is required.

按住「上發條」，再按「放行」。拖曳旋轉視角，滾輪或雙指縮放。按「拆背板」觀察齒輪，或選「列隊」讓五台一起走。點選下方肖像可回到單機模式。

| Robot | Finish and movement |
|---|---|
| Atlas 擎天 | Silver chrome, scarlet boots and swinging arms |
| Sputnik 星旅 | Blue enamel, rotating aerial and orbital dial |
| Furnace 熔爐 | Vermilion with a spinning brass wheel |
| Mercury 水星 | Ivory and copper, rolling drive |
| Titan 泰坦 | Gunmetal, opening chest shutters |

Tap or hold **Wind key**. After insertion you can also turn the key clockwise by dragging around it from the right side. **Release** removes the key and starts the motor. Pause to wind again. A partial wind gives a shorter trip. **Open back** removes the rear cover. Zoom and Shift-drag vertically for detail. The camera follows the toy. **Parade** pauses the collection and preserves each spring level. Reset in Parade to line up all five at the start. Wind all, then release. Photo saves the 3D layer with transparency.

Keyboard shortcuts include 1–5 for the toys, W to wind, R to release or pause, B for the rear, P for parade, arrows to rotate and Esc to reset.

The lighting adapts the reflection strips from The Watchmaker. The mechanism is an animated representation with a spring energy model, linked gear ratios and synthesized sounds. Travel is along separate lanes. Winding resistance changes angular gain. There is no physical force feedback or gear contact solver.

### Studio

From the repository root with Node 22+:

- `node studio/test.cjs` runs the actual Three.js scene and simulation with a stub renderer and DOM. It checks motion, transforms, energy, playback and language changes. It does not test pixels or audio.
- `node studio/build.cjs` regenerates the standalone HTML and studio/parts.json from the runtime models.
- `blender -b --factory-startup -P studio/import.py` uses that JSON to construct an editable static collection in studio/Window-V.blend. The browser provides motion, lights and sound. The Blender step has not been run in this build.

Three.js is included under its [MIT license](LICENSE-three.txt).
