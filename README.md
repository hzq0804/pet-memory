# pet-memory

给 DeepSeek Harness（dsh）用的长期记忆插件：本地 JSON 存储、人可读、可手动编辑，不做云同步。

## 能力

- 7 个工具：`memory_save` / `memory_search` / `memory_list` / `memory_pin` / `memory_unpin` / `memory_forget` / `memory_recall`
- 每轮对话第一步自动注入相关记忆（只展示不续命）
- 三档寿命：`daily`（1 分=1 分钟）、`long`（1 分=30 分钟）、`forever`（永久）
- 懒衰减：关机也照算，分数掉光先进档案，可用 `memory_recall` 捞回
- 想起续命：`memory_search` 命中的条目会加寿命（6 小时冷却，单次封顶）
- 自动升档：重要度高的条目自动升级到 long / forever，升了不回退
- 转述降权：粘贴别人的话不会被抬成高价值记忆
- 类型分层：`fact`（事实）/ `preference`（偏好，寿命 ×2）/ `episode`（事件，衰减更快）

## 安装

### 方式一：dsh 命令行

```bash
dsh plugin add pet-memory
```

或指定 profile：

```bash
dsh --profile web plugin add pet-memory
```

### 方式二：从 GitHub 直接装

在 dsh 的「设置 → 插件 → 添加插件」里填：

```
hzq0804/pet-memory
```

### 方式三：手动

把本仓库的 `package.json`、`cordis.patch.yml`、`lib/` 复制到 profile 的
`node_modules/pet-memory/` 下，再在 `cordis.patch.yml` 里加：

```yaml
- insert:
    - id: pet-memory
      name: pet-memory
```

装完把 dsh 重启一次。

## 数据位置

`${DSH_HOME}/memory/memories.json`，默认即 `~/.dsh/memory/memories.json`。
原子写入（临时文件 + rename），文件损坏会自动备份成 `memories.json.broken-<时间戳>`。

## 配置项

| 键 | 默认 | 说明 |
|---|---|---|
| `injectLimit` | 8 | 首轮注入最多条数 |
| `injectChars` | 1200 | 首轮注入字符预算 |
| `injectEnabled` | true | 是否启用首轮注入 |
| `decayEnabled` | true | 是否启用懒衰减 |
| `dir` | 空 | 显式指定数据目录 |

## 卸载

移除 `cordis.patch.yml` 里 `id: pet-memory` 的条目并删除 `node_modules/pet-memory`，重启 dsh。
记忆数据默认保留，要清就删 `${DSH_HOME}/memory/memories.json`。

## 许可

MIT
