# 鄱阳湖 · 万羽来归

鄱阳湖旅游文化宣传片：候鸟生态主题，时长 120 秒，1920×1080，30 fps。

当前是**旁白版**（个人练习，非商用）：加了中文旁白，换用了几张授权为"署名-非商业性使用"的照片，所以成片不能用于商业用途。

## 结构

| 时间 | 段落 | 画面 |
|---|---|---|
| 0–12 秒 | 序 | 王勃《滕王阁序》"落霞与孤鹜齐飞，秋水共长天一色"，接晨雾中的灰鹤 |
| 12–44 秒 | 其一 · 水 | 哨兵二号卫星影像：从长江、湖口、庐山推进到湖区；丰水期（2020 年 10 月）退为枯水期（2024 年 12 月），呼应"洪水一片，枯水一线" |
| 44–56 秒 | 迁徙 | 地图：六种候鸟从繁殖地飞抵鄱阳湖，其中白鹤约 5000 公里 |
| 56–88 秒 | 其二 · 羽 | 灰鹤、小天鹅、白鹤（飞行与鹤群）、白琵鹭、东方白鹳、反嘴鹬、鸿雁 |
| 88–104 秒 | 其三 · 和 | 水墨色调。"渔舟唱晚，响穷彭蠡之滨"；长江十年禁渔；湖边观鸟的人群 |
| 104–120 秒 | 尾声 | 白鹤群起飞，片名"鄱阳湖 · 万羽来归"，署名与授权 |

## 旁白

- 文稿和每句的入点在 `music/voiceover.py`，共 18 句，约 53 秒。字幕与旁白同步，逐行出现。
- 声音：微软 Edge 语音合成，"云健"（zh-CN-YunjianNeural），用 `edge-tts` 生成。
  - 多音字用同音字处理：稿中的"彭蠡"读音按"彭里"送进合成器。
- 混音：旁白经过高通、轻压缩和少量混响；旁白出现时音乐、环境声和鹤鸣自动压低 7 dB，旁白比压低后的背景高约 9 LU。

## 素材与授权（发布时必须保留片尾署名）

- **照片**：均来自 iNaturalist，经过调色。
  - CC BY-NC 4.0（署名-非商业性使用）：小铖/Smalltown（smalltown_huang）、Logan Fu（manfu）、桃子（tausher）、冰鹡鸰（bingjl）、vasiliipavlov。
  - CC BY 4.0：Jiao Sun（孙娇）。
  - CC BY-SA 4.0：b3x88xjwrdusjs9。
  - 因为用了 CC BY-NC 照片，**成片只能非商业使用**。如果以后要商用，需要把这 9 张照片（`film/src/data/photos.json` 中授权为 CC-BY-NC 的）换掉。
  - 每张照片的作者、授权和链接见 `film/src/data/photos.json`。
- **旁白**：微软 Edge 语音合成（云健），仅限个人练习使用。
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
   - 非商用照片的原图在 `assets/photos/nc_*.jpg`，来源信息在 `assets/photos/selection_nc.json`。
2. 迁徙地图数据：`python3 tools/make_map.py`。
   - 需要 Natural Earth 的 GeoJSON 数据。
3. 卫星段：`python3 tools/render_sat.py --chunk=i/3`。
   - 需要先用 `tools/fetch/` 里的脚本下载并拼接哨兵二号影像。
   - 渲染完把三段视频拼接起来。
4. 音乐和旁白：依次运行 `music/` 里的 `compose.py`、`render.py`、`ambience.py`、`voiceover.py`、`mix_final.py`。
   - `voiceover.py` 需要 `pip install edge-tts` 和网络（经代理时会自动带上 `HTTPS_PROXY`）。
5. 字体子集：改过画面上的中文后运行 `python3 tools/subset_font.py`，它会顺便检查有没有缺字。
6. 成片：

```bash
cd film && npx remotion render src/index.ts Poyang out/poyang.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --codec=h264 --crf=16
```

体积较大的中间文件没有提交到仓库，可按上面的步骤重新生成：卫星视频、音频 WAV、照片原图、node_modules 和成片。
