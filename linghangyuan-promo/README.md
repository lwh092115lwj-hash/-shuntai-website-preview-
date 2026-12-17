# 领杭员文化传媒 · 宣传片（应聘作品）

竖屏 1080×1920 · 30fps · 52.6 秒，用 [Remotion](https://remotion.dev) 制作。
成片：`领杭员宣传片_应聘作品.mp4`

## 结构（按 105 BPM 卡点，每个剪辑点都在小节线上）

| 场景 | 内容 |
| --- | --- |
| SC01 开场 | "领航员" 被红笔改成 "领杭员"——在杭州，给品牌领航 |
| SC02 品牌 | 钱江新城夜景 + 罗盘，品牌名与业务标签 |
| SC03 航线 | 飞机沿航线飞过三家客户 |
| SC04 龙羊峡 | 卫星锁定 → 海拔 2600m → 作品封面 3D 轮播 |
| SC05 黄关 | 「创始人说」合集 111 期，把创始人拍成 IP |
| SC06 香香食局 | 12 张封面按八分音符弹出，一头羊 → 14 道菜 |
| SC07 作品墙 | 3D 作品墙：3 站、3 个行业，凑齐一桌菜 |
| SC08 收尾 | 让好品牌，被更多人看见 |
| SC09 登机牌 | PS. 领杭员，还缺一位剪辑师吗？→ 已投递 |

## 第二支：李文俊 · 自我介绍（`LiWenjunIntro`）

成片：`李文俊_自我介绍.mp4`（1080×1920，30fps，约 51 秒，-14 LUFS）。

概念：**简历画成一套工程图纸**。8 张图纸，每张换页都卡在小节线上（126 BPM，`src/intro/timing.ts`），
外面是一直不变的图框和标题栏（图名 / 图号 / 张次 / 比例）。

| 张次 | 内容 |
| --- | --- |
| 01 封面 | CAD 命令行：NEW → RECTANG → PLOT，“这不是一份简历，是一张图纸。” |
| 02 主视图 | 证件照逐行扫描出图，尺寸线 + 标注（发量：充足 ✓），参数表 |
| 03 性能参数 | 专业前 10%、奖学金 ×2、项目预算 ¥12 万、200+ 学生绩点数据 |
| 04 实测报告 | 世界职业院校技能大赛 水利赛道银奖；坝体断面草图 → 拉伸凸台（示意） |
| 05 剪辑作品 | 江西省博物馆宣传片：监视器线稿、时间线、课程作业评选第 1 名 |
| 06 实习记录 | 顺泰建筑实习清单 + 图纸“找不同” |
| 07 设计说明 | 图纸精确到毫米 → 剪辑精确到帧：“同一种较真，换了一把尺子。” |
| 08 审核栏 | 标题栏 + 联系方式，“☑ 约个面试？（已经帮您勾好了）” |

代码：`src/intro/`（`kit.tsx` 图纸组件，`Frame.tsx` 图框，`SheetsA/B.tsx` 各张图纸，`Intro.tsx` 编排与音效）。

```bash
npx remotion render LiWenjunIntro out/intro_raw.mp4
```

## 常用修改

- 登机牌上的乘客名字：`src/Root.tsx` 里的 `applicantName`
- 节拍与场景时长：`src/lib/timing.ts`
- 音效时间表：`src/Promo.tsx` 里的 `SFX`

## 预览与渲染

```bash
npm i
npm run dev        # Remotion Studio 预览
npx remotion render LinghangyuanPromo out/render.mp4
# 响度标准化（-14 LUFS）
ffmpeg -i out/render.mp4 -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k final.mp4
```

## 素材与授权

- 音乐：Super Power Pop Rock — Kara Square（Jamendo，CC BY 3.0）
- 钱江新城夜景 — Nat4Eben / Wikimedia Commons（CC BY-SA 4.0）
- 龙羊峡卫星图 — NASA Earth Observatory / Landsat 8
- 音效：Pixabay Content License
- 字体：Noto Sans SC、站酷快乐体、站酷庆科黄油体、马善政楷书、JetBrains Mono、Anton（均为 SIL OFL）
- 案例封面与客户 Logo 截自各品牌微信视频号主页
- 自我介绍音乐：Des Musiques Différentes — RudySeb（Jamendo，CC BY 2.0）
- 自我介绍字体另加 Noto Serif SC（SIL OFL）；证件照取自本人简历
