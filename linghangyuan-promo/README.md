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
