# Codex Pet Recorder Director

一个给视频录制用的 Codex Pet 动作导演台。

它不会等待 Codex 真正触发状态，而是直接读取 Codex pet 的 `pet.json` 和 `spritesheet.webp`，让你手动播放每个动作，方便录制宠物在桌面上的表现。

## 文件夹结构

```text
codex-pet-recorder/
├── README.md              # 使用说明
├── start-mac.command      # macOS 双击启动脚本
├── package.json           # npm 命令和依赖
├── package-lock.json      # 锁定依赖版本
├── pet/                   # 单个自定义 pet 放这里
├── pets/                  # 多个自定义 pet 放这里
├── scripts/
│   └── validate.js        # 检查 pet 包和图集尺寸
├── src/                   # Electron 主程序和界面
└── test/                  # 自动测试
```

## 快速启动

第一次使用先安装依赖：

```bash
cd codex-pet-recorder
npm install
```

之后可以直接双击：

```text
start-mac.command
```

也可以从终端启动：

```bash
npm start
```

启动后会出现两个窗口：

- 透明置顶宠物窗口：只显示宠物，适合录屏。
- 控制面板窗口：切换动作、调速度、调缩放、切 click-through。

## 放入自己的 Codex Pet

最简单方式：把一套完整 pet 放到 `pet/` 目录：

```text
codex-pet-recorder/
└── pet/
    ├── pet.json
    └── spritesheet.webp
```

也可以放多个 pet 到 `pets/`：

```text
codex-pet-recorder/
└── pets/
    └── your-pet-name/
        ├── pet.json
        └── spritesheet.webp
```

加载优先级：

1. `pet/`
2. 项目根目录下的 `pet.json`
3. `pets/<任意名字>/`
4. `~/.codex/pets/mametchi-local`

如果本地没有放 pet，程序会自动回退到当前 Mametchi。

## Pet 文件要求

`pet.json` 示例：

```json
{
  "id": "your-pet-name",
  "displayName": "Your Pet Name",
  "description": "A short description.",
  "spritesheetPath": "spritesheet.webp"
}
```

`spritesheet.webp` 必须符合 Codex pet 标准：

- 尺寸：`1536 x 1872`
- 网格：`8 列 x 9 行`
- 单帧：`192 x 208`
- 行顺序：`idle`, `running-right`, `running-left`, `waving`, `jumping`, `failed`, `waiting`, `running`, `review`

## 录制控制

- 动作按钮：手动播放 9 个 Codex pet 状态。
- 速度：`0.25x - 4x`
- 缩放：`0.2x - 2x`
- 循环播放：适合长时间录某个动作。
- 单帧控制：检查动作帧序或录制静态姿势。
- 位置预设：居中、左下、右下、靠近鼠标。
- Click-through：让宠物窗口不挡鼠标，适合录桌面操作。

## 快捷键

- `1` 到 `9`：切换动作
- `Space`：播放 / 暂停
- `[` / `]`：上一帧 / 下一帧
- `C`：切换 click-through

## 检查与测试

检查当前加载的 pet：

```bash
npm run validate
```

运行自动测试：

```bash
npm test
```

## 备注

- 这个工具只负责现场预览和录制辅助，不导出 MP4/GIF。
- 自定义 pet 文件夹已被 `.gitignore` 忽略，避免把个人素材误提交。
- 原始 Codex pet 文件不会被修改。
