/**
 * 路由状态管理器
 *
 * 负责管理路由初始化状态、重置路由相关状态
 * 将状态管理逻辑从路由守卫中分离，使守卫文件只关注守卫逻辑
 *
 * ## 主要功能
 * - 路由初始化状态管理（防止并发和死循环）
 * - 重置路由状态（移除动态路由、清空菜单等）
 * - 强制触发导航的工具方法
 *
 * @module router/core/RouteStateManager
 * @author Art Design Pro Team
 */

import type { Router } from 'vue-router'
import { useMenuStore } from '@/store/modules/menu'
import { IframeRouteManager } from './IframeRouteManager'
import type { RouteRegistry } from './RouteRegistry'

/**
 * 路由状态管理器
 * 单例模式，全局唯一实例
 */
export class RouteStateManager {
  private static instance: RouteStateManager | null = null

  private routeRegistry: RouteRegistry | null = null

  private routeInitFailed = false
  private routeInitInProgress = false

  private constructor() {}

  /**
   * 获取单例实例
   */
  static getInstance(): RouteStateManager {
    if (!RouteStateManager.instance) {
      RouteStateManager.instance = new RouteStateManager()
    }
    return RouteStateManager.instance
  }

  /**
   * 设置路由注册器实例
   */
  setRouteRegistry(registry: RouteRegistry): void {
    this.routeRegistry = registry
  }

  /**
   * 获取路由初始化失败状态
   */
  isInitFailed(): boolean {
    return this.routeInitFailed
  }

  /**
   * 获取路由初始化进行中状态
   */
  isInitInProgress(): boolean {
    return this.routeInitInProgress
  }

  /**
   * 设置路由初始化进行中状态
   */
  setInitInProgress(value: boolean): void {
    this.routeInitInProgress = value
  }

  /**
   * 标记路由初始化失败
   */
  markInitFailed(): void {
    this.routeInitFailed = true
    this.routeInitInProgress = false
  }

  /**
   * 重置路由初始化状态
   * 用于重新登录、切换角色等场景
   */
  resetInitState(): void {
    this.routeInitFailed = false
    this.routeInitInProgress = false
  }

  /**
   * 立即重置所有路由相关状态（无延迟）
   * 包括：移除动态路由、清空 iframe 路由、清空菜单、重置初始化状态
   */
  resetAllStateImmediate(): void {
    this.routeRegistry?.unregister()
    IframeRouteManager.getInstance().clear()

    const menuStore = useMenuStore()
    menuStore.removeAllDynamicRoutes()
    menuStore.setMenuList([])

    this.resetInitState()
  }

  /**
   * 延迟重置路由相关状态
   * @param delay 延迟时间（毫秒）
   */
  resetAllState(delay: number): void {
    setTimeout(() => {
      this.resetAllStateImmediate()
    }, delay)
  }

  /**
   * 创建强制触发导航的 query 参数
   * 添加时间戳参数确保即使路径相同也会触发导航守卫
   * @returns 包含时间戳的 query 对象
   */
  static createForceNavigationQuery(): Record<string, string> {
    return {
      _t: Date.now().toString()
    }
  }

  /**
   * 强制导航到指定路径（确保触发守卫）
   * 通过添加时间戳 query 参数确保即使路径相同也会触发导航
   * @param router Vue Router 实例
   * @param path 目标路径，默认使用当前路径
   */
  static async forceNavigate(router: Router, path?: string): Promise<void> {
    const targetPath = path || router.currentRoute.value.fullPath
    const query = {
      ...router.currentRoute.value.query,
      ...RouteStateManager.createForceNavigationQuery()
    }
    await router.replace({
      path: targetPath,
      query
    })
  }
}
