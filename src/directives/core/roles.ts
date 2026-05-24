/**
 * v-roles 角色权限指令
 *
 * 基于用户角色控制 DOM 元素的显示和隐藏。
 * 只要用户拥有指定角色中的任意一个，元素就会显示，否则从 DOM 中移除。
 *
 * ## 主要功能
 *
 * - 角色验证 - 检查用户是否拥有指定角色
 * - 多角色支持 - 支持单个角色或多个角色（满足其一即可）
 * - DOM 控制 - 无权限时自动移除元素，而非隐藏
 * - 响应式更新 - 角色变化时自动更新元素状态
 *
 * ## 使用示例
 *
 * ```vue
 * <template>
 *   <!-- 单个角色 - 只有超级管理员可见 -->
 *   <el-button v-roles="'R_SUPER'">超级管理员功能</el-button>
 *
 *   <!-- 多个角色 - 超级管理员或普通管理员可见 -->
 *   <el-button v-roles="['R_SUPER', 'R_ADMIN']">管理员功能</el-button>
 *
 *   <!-- 应用到任意元素 -->
 *   <div v-roles="['R_SUPER', 'R_ADMIN', 'R_USER']">
 *     所有登录用户可见的内容
 *   </div>
 * </template>
 * ```
 *
 * ## 权限逻辑
 *
 * - 用户角色从 userStore.getUserInfo.roles 获取
 * - 只要用户拥有指定角色中的任意一个，元素就会显示
 * - 如果用户没有任何角色或不满足条件，元素将被移除
 *
 * ## 注意事项
 *
 * - 该指令会直接移除 DOM 元素，而不是使用 v-if 隐藏
 * - 适用于基于角色的粗粒度权限控制
 * - 如需基于具体操作的细粒度权限控制，请使用 v-auth 指令
 *
 * @module directives/roles
 * @author Art Design Pro Team
 */

import { useUserStore } from '@/store/modules/user'
import { App, Directive, DirectiveBinding, watchEffect, Comment } from 'vue'

export type RolesDirective = Directive<HTMLElement, string | string[]>

function checkRolePermission(
  binding: DirectiveBinding<string | string[]>
): boolean {
  const userStore = useUserStore()
  const userRoles = userStore.getUserInfo.roles

  if (!userRoles?.length) {
    return false
  }

  const requiredRoles = Array.isArray(binding.value) ? binding.value : [binding.value]
  return requiredRoles.some((role: string) => userRoles.includes(role))
}

const rolesDirective: RolesDirective = {
  mounted(el, binding) {
    const placeholder = new Comment('v-roles')

    const stopWatcher = watchEffect(() => {
      const hasPermission = checkRolePermission(binding)

      if (hasPermission) {
        if (placeholder.parentNode) {
          placeholder.parentNode.replaceChild(el, placeholder)
        }
      } else {
        if (el.parentNode) {
          el.parentNode.replaceChild(placeholder, el)
        }
      }
    })

    ;(el as any).__rolesWatcher = stopWatcher
    ;(el as any).__rolesPlaceholder = placeholder
  },
  unmounted(el) {
    const stopWatcher = (el as any).__rolesWatcher
    if (typeof stopWatcher === 'function') {
      stopWatcher()
    }
    delete (el as any).__rolesWatcher
    delete (el as any).__rolesPlaceholder
  }
}

export function setupRolesDirective(app: App): void {
  app.directive('roles', rolesDirective)
}
