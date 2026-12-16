# 鄱阳湖 · 万羽来归

鄱阳湖旅游文化宣传片：候鸟生态主题，时长 120 秒，1920×1080，30 fps。

## 结构

| 时间 | 段落 | 画面 |
|---|---|---|
| 0–12 秒 | 序 | 王勃《滕王阁序》"落霞与孤鹜齐飞，秋水共长天一色"，接晨雾中的灰鹤 |
| 12–44 秒 | 其一 · 水 | 哨兵二号卫星影像：从长江、湖口、庐山推进到湖区；丰水期（2020 年 10 月）退为枯水期（2024 年 12 月），呼应"洪水一片，枯水一线" |
| 44–56 秒 | 迁徙 | 地图：六种候鸟从繁殖地飞抵鄱阳湖，其中白鹤约 5000 公里 |
| 56–88 秒 | 其二 · 羽 | 灰鹤、小天鹅、白鹤、白琵鹭、东方白鹳、鸿雁 |
| 88–104 秒 | 其三 · 和 | 水墨色调。"渔舟唱晚，响穷彭蠡之滨"；长江十年禁渔 |
| 104–120 秒 | 尾声 | 鹤群，片名"鄱阳湖 · 万羽来归"，署名与授权 |

## 素材与授权（发布时必须保留片尾署名）

- **照片**：来自 iNaturalist，只选用了允许商用的授权。
  - Jiao Sun（孙娇），CC BY 4.0
  - iNaturalist 用户 b3x88xjwrdusjs9，CC BY-SA 4.0
  - 注意：使用了 CC BY-SA 照片（并经过调色），**成片按 CC BY-SA 4.0 共享**；如果不希望这样，需要把这位作者的 8 张照片换掉。
  - 每张照片的链接见 `film/src/data/photos.json`。
- **卫星影像**："Contains modified Copernicus Sentinel data 2020, 2024"（哥白尼计划哨兵二号，经 AWS 开放数据获取）。
- **鹤鸣录音**：来自 Freesound，作者与授权见 `assets/audio/sfx/credits.json`。
  - Garuda1982（CC BY 4.0）
  - Soundholder、soundbytez（CC BY 3.0）
  - joakgust（CC0）
- **地图数据**：Natural Earth（公有领域）。
- **字体**：Noto Serif SC、Cormorant Garamond、霞鹜文楷，均为 SIL OFL 授权。
- **音乐**：原创配乐。
  - 作曲：`music/compose.py`；渲染：`music/render.py`（FluidSynth 加 MuseScore 音色库）。
  - 风声、水声为程序合成：`music/ambience.py`。
  - 总混音：`music/mix_final.py`，响度 -16 LUFS，峰值 -1.2 dBFS。

文案中的数据核对：

- 每年七十余万只候鸟在此越冬、越冬白鹤数量全球第一：新华社 2026 年 2 月报道。
- "洪水一片，枯水一线"：当地俗语。

## 重新生成

1. 调色照片：`python3 tools/grade_photos.py`。
2. 迁徙地图数据：`python3 tools/make_map.py`。
   - 需要 Natural Earth 的 GeoJSON 数据。
3. 卫星段：`python3 tools/render_sat.py --chunk=i/3`。
   - 需要先用 `tools/fetch/` 里的脚本下载并拼接哨兵二号影像。
   - 渲染完把三段视频拼接起来。
4. 音乐：依次运行 `music/` 里的 `compose.py`、`render.py`、`ambience.py`、`mix_final.py`。
5. 成片：

```bash
cd film && npx remotion render src/index.ts Poyang out/poyang.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --codec=h264 --crf=16
```

体积较大的中间文件没有提交到仓库，可按上面的步骤重新生成：卫星视频、音频 WAV、照片原图、node_modules 和成片。
