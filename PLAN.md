# 赛博鱼缸 CyberTank — 项目计划

## 目标
5 分钟可演示的前端小项目。核心展示 **喂鱼 → 赚金币 → 升级（鱼/鱼缸/水草）** 的爽快循环。
初始送一些金币，让演示一上来就能花。

## 技术选型
- 纯前端，无构建步骤、零依赖。
- HTML + Canvas 2D + 原生 ES Modules（`<script type="module">`）。
- 模块之间通过一个共享的 `state` 对象通信，避免过度抽象。

## 跨平台 / 本地运行
项目在 Windows 和 macOS 都能直接打开，**只用相对路径**，不写任何盘符或绝对路径。

**注意**：原生 ES Modules 在 `file://` 协议下会被浏览器 CORS 阻止（Chrome/Safari 都会报错）。所以**双击打开不行**，必须起一个本地静态服务器。任选其一：

- **Python**（Mac 自带，Windows 装了 Python 也有）：
  ```
  cd cybertank
  python3 -m http.server 8000
  ```
  然后浏览器开 `http://localhost:8000`

- **Node**（任意一台装了 npm 的机器）：
  ```
  npx serve
  ```

- **VS Code**：装 "Live Server" 扩展，右键 `index.html` → Open with Live Server

文件本身没有平台差异（路径全部相对、用 `/` 而非 `\`、UTF-8 编码、LF 换行），Mac 和 Windows 行为完全一致。

## 目录结构

```
h:\cybertank\
├── index.html              # 入口：HUD、商店按钮、画布；引入 main.js
├── styles.css              # 所有样式（赛博风：深蓝渐变 + 霓虹辉光）
├── PLAN.md                 # 本文件
└── src\
    ├── main.js             # 启动：初始化 state、绑定事件、启动主循环
    ├── state.js            # 全局 state（金币、等级、鱼/食物/水草/气泡数组）
    ├── config.js           # 调参：价格、初始金币、调色板、等级上限等
    ├── fish.js             # Fish 类：AI 行为（巡游/追食/躲鼠标）+ 绘制
    ├── plant.js            # Plant 类：摇摆动画 + 绘制
    ├── food.js             # Food：投食、下沉、被吃
    ├── bubbles.js          # 气泡粒子
    ├── background.js       # 背景渐变 + 光柱 + 地面
    ├── shop.js             # 商店逻辑：价格计算、购买、HUD 更新
    ├── input.js            # 鼠标事件：移动（鱼害怕）、点击（投食）
    ├── render.js           # 主循环：清屏 → 背景 → 水草 → 气泡 → 食物 → 鱼 → 金币飘字
    └── ui.js               # toast 弹窗、HUD 数字更新
```

## 模块职责

### `config.js`
- `INITIAL_COINS = 100`
- `PRICES`：鱼/升级/水草的基础价 + 递增公式
- `MAX_LEVEL = 3`
- `FISH_PALETTES`：普通色 5 套 + 稀有色 2 套（升级后解锁）
- `TANK_TINTS`：3 个等级对应的鱼缸背景色

### `state.js`
- 单例 `state`：`{ coins, level, fishes, foods, plants, bubbles, coinPops, mouse, canvas: {W, H} }`
- 提供 `addCoins / spend / canAfford` 几个小工具函数

### `fish.js`
- `class Fish`，构造参数：`tier`
- `update()`：找最近食物 → 追逐 → 吃掉 → 加金币；否则随机巡游 + 躲避鼠标
- `draw(ctx)`：椭圆身体 + 尾巴摆动 + 鳍 + 眼睛；tier ≥ 2 加 glow

### `plant.js`
- `class Plant`，构造参数：`x`
- 多段折线 + 正弦摇摆；tier ≥ 2 加 glow，hue 升级时变色

### `food.js`
- 普通对象 `{x, y, phase}`，下沉 + 轻微漂移
- 落到底部消失（不会无限堆积）

### `bubbles.js`
- 从底部随机生成，向上飘 + 横向摇摆，到顶消失

### `background.js`
- 根据 `state.level` 选 tint
- 画渐变 + 4 条流动光柱 + 底部沙地阴影

### `input.js`
- `mousemove`：更新 `state.mouse`，鱼会感知并躲避
- `click`：在点击处生成 3 颗食物
- `mouseleave`：取消鼠标活跃

### `shop.js`
- `getPrices()`：根据当前数量动态计算
- 三个按钮的 click handler：检查金币 → 扣款 → 创建对象 → toast → 更新 HUD
- 升级时：更新已有鱼的 tier/颜色/尺寸，水草也升一级

### `ui.js`
- `updateHUD()`：刷新金币/等级/鱼数/价格/按钮 disabled
- `toast(msg)`：中央弹一个提示

### `render.js`
- 主循环 `loop(t)`：按 z 顺序渲染所有对象
- 金币飘字 `+N`：吃食物时由 `fish.update` 推入 `state.coinPops`，这里渲染并淡出

### `main.js`
- `resize()` 处理 devicePixelRatio
- 初始化：3 条普通鱼 + 2 株普通水草 + 100 金币
- 注册输入和商店事件，启动主循环

## 演示节奏（5 分钟）
1. **0:00–0:30** 打开页面，赛博风鱼缸 + 3 条游动的鱼，鼠标靠近鱼会躲开
2. **0:30–1:30** 点击水中投食，鱼追过去吃，金币 +N 飘起，HUD 跳数
3. **1:30–2:30** 攒够 50 金币 → 加鱼；攒够 80 → 加水草
4. **2:30–4:00** 攒够 200 → 升级鱼缸 Lv.2，背景变色，鱼变发光，水草变青绿
5. **4:00–5:00** 再升一级到 Lv.3，出现稀有色鱼（粉紫/金色），整体观感"贵"

## 实现顺序
1. `index.html` + `styles.css` 骨架（HUD + 商店按钮 + 画布）
2. `state.js` + `config.js`
3. `background.js` + `bubbles.js`（先把空鱼缸跑起来）
4. `fish.js`（让鱼游动）
5. `input.js` + `food.js`（点击投食）
6. `plant.js`
7. `shop.js` + `ui.js`（购买和升级）
8. `main.js` + `render.js` 串起来
9. 调优：调色、glow 强度、价格曲线

## 后续可能的修改点（保持模块独立的理由）
- 换美术风格 → 只改 `fish.js` / `plant.js` / `background.js`
- 新增"宠物"/"装饰物" → 加一个新模块，注册到 `render.js`
- 接持久化（localStorage）→ 只在 `state.js` 加 save/load
- 接真 AI 行为 → 替换 `fish.js` 的 `update`

---

确认后我就按这个结构开始写。如果有想调整的（比如改文件划分、加/去模块、改美术方向），告诉我。
