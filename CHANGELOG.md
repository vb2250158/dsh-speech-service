# 更新记录

## 0.2.6 (2026-12-29)

- 扩展兼容范围，新增 Cordis 4.3.1-alpha.1、DSH 0.4.1-alpha.1、Schemastery 3.21.1-alpha.1。
- Add Cordis 4.3.1-alpha.1, DSH 0.4.1-alpha.1, Schemastery 3.21.1-alpha.1 to the supported version ranges.

## 0.2.5 (2026-12-26)

- 兼容目标：DSH 0.4.0-rc.1。保留已有版本范围，验证待完成。
- Compatibility target: DSH 0.4.0-rc.1. Existing version ranges remain; validation is pending.

## 0.2.4 (2026-12-26)

- 安装清单增加对 DSH 0.4.0-alpha.2、Cordis 4.2.2-alpha.4、Schemastery 3.20.2-alpha.4 的支持，原有版本范围保持不变。
- The manifest adds support for DSH 0.4.0-alpha.2, Cordis 4.2.2-alpha.4, Schemastery 3.20.2-alpha.4 and retains the previous version ranges.

## 0.2.3 (2026-12-23)

- 插件安装清单新增 Cordis 4.2.2-alpha.3、Schemastery 3.20.2-alpha.3，保留原版本范围。
- The plugin manifest now accepts Cordis 4.2.2-alpha.3, Schemastery 3.20.2-alpha.3. Previous version ranges remain in the manifest.

## 0.2.2 (2026-12-23)

- 插件安装清单新增 DSH 0.4.0-alpha.1、Cordis 4.2.2-alpha.1、Schemastery 3.20.2-alpha.1、React 19.3.1，保留原版本范围。
- The plugin manifest now accepts DSH 0.4.0-alpha.1, Cordis 4.2.2-alpha.1, Schemastery 3.20.2-alpha.1, React 19.3.1. Previous version ranges remain in the manifest.

## 0.2.1

- 在会话播放器旁添加语音设置入口，并在全局设置添加「语音」页。
- 保存自动朗读开关和 Rabi 朗读模型选择。已有配置继续跟随 Rabi 默认模型。

## 0.2.0

- 增加可增删、编辑和停用的多个本地 ASR 模型，支持 FunASR 与 faster-whisper 后端。
- 使用官方识别器注册与切换接口，保留现有录音和自动发送流程；撤销模型时取消并释放在途任务。

## 0.1.0

- 从本机官方源码补丁迁出语音输入增强，作为独立插件发布。
- 使用官方识别接口与标准输入动作，实现波形、静音收尾和自动发送。
- 自动朗读调用现有 Rabi 合成接口；偏好由本插件单独持有。
- 各增强可分别停用，输入替换撤销后恢复官方控件。
