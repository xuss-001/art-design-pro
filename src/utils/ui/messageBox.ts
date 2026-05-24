/**
 * Element Plus MessageBox 工具函数
 *
 * 提供 MessageBox 相关的通用工具函数
 *
 * ## 主要功能
 *
 * - 可靠地判断 ElMessageBox.confirm 的取消操作
 * - 兼容 Element Plus 不同版本的取消行为
 *
 * ## 使用场景
 *
 * - 在调用 ElMessageBox.confirm 后需要区分"用户取消"和"真正错误"的场景
 * - 删除操作前的确认对话框
 * - 其他需要用户确认的危险操作
 *
 * @module utils/ui/messageBox
 * @author Art Design Pro Team
 */

/**
 * 判断 ElMessageBox 是否为用户取消操作
 *
 * Element Plus 不同版本取消行为可能不同，统一封装判断逻辑：
 * - 字符串形式：'cancel'、'close'
 * - 对象形式：{ action: 'cancel' }、{ action: 'close' }、{ type: 'cancel' } 等
 *
 * @param error - catch 块中捕获的错误对象
 * @returns 是否为用户取消操作
 *
 * @example
 * ```typescript
 * try {
 *   await ElMessageBox.confirm('确定要删除吗？', '提示')
 *   // 执行删除操作
 * } catch (error) {
 *   if (isMessageBoxCancel(error)) return
 *   // 处理真正的错误
 * }
 * ```
 */
export const isMessageBoxCancel = (error: unknown): boolean => {
  if (error === 'cancel' || error === 'close') return true

  if (typeof error === 'object' && error !== null) {
    const err = error as Record<string, unknown>
    if (err.action === 'cancel' || err.action === 'close') return true
    if (err.type === 'cancel' || err.type === 'close') return true
  }

  return false
}
