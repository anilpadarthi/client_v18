import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanActivateChild, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { NavItem } from '../layout/sidebar/nav-item/nav-item';
import { AdminItems } from '../layout/sidebar/Menus/admin-data';
import { ManagerItems } from '../layout/sidebar/Menus/manager-data';
import { AgentItems } from '../layout/sidebar/Menus/agent-data';
import { HRItems } from '../layout/sidebar/Menus/hr-data';
import { WarehouseItems } from '../layout/sidebar/Menus/warehouse-data';
import { CallCenterItems } from '../layout/sidebar/Menus/callcenter-data';
import { RetailerItems } from '../layout/sidebar/Menus/retailer-data';
import { WebstorgeService } from './web-storage.service';

const roleMenus: Record<number, NavItem[]> = {
  1: AdminItems,
  2: AdminItems,
  3: ManagerItems,
  4: AgentItems,
  5: HRItems,
  6: WarehouseItems,
  7: CallCenterItems,
  8: AdminItems,
  9: RetailerItems,
};

const menuRouteAliases: Record<string, string[]> = {
  'area/create': ['areas'],
  'area/edit': ['areas'],
  'shop/create': ['shops'],
  'shop/edit': ['shops'],
  'network/create': ['networks'],
  'network/edit': ['networks'],
  'user/create': ['users'],
  'user/edit': ['users'],
  'supplier/create': ['suppliers'],
  'supplier/edit': ['suppliers'],
  'category/create': ['categories'],
  'category/edit': ['categories'],
  'sub-category/create': ['sub-categories'],
  'sub-category/edit': ['sub-categories'],
  'product/create': ['products'],
  'product/edit': ['products'],
  'product/bundle/create': ['products'],
  'product/bundle/edit': ['products'],
  'invoice/create': ['invoice/list'],
  'invoice': ['invoice/list'],
  'accessories/create-order': ['accessories/sales', 'onfield'],
  'accessories/edit-order': ['accessories/sales', 'onfield'],
  'retailer/shopportal': ['onfield'],
};

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate, CanActivateChild {
  constructor(private router: Router, private webStorageService: WebstorgeService) { }

  canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    return this.hasRouteAccess(state.url);
  }

  canActivateChild(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    return this.hasRouteAccess(state.url);
  }

  private hasRouteAccess(url: string): boolean | UrlTree {
    const user = this.webStorageService.getUserInfo();
    const roleId = Number(user?.userRoleId);
    const path = this.normalizePath(url);

    if (!roleMenus[roleId]) {
      return this.router.createUrlTree(['/login']);
    }

    if (path === 'home' || path === 'global-search') {
      return true;
    }

    if (roleId === 9 && path === 'retailer/dashboard') {
      return true;
    }

    if (path === 'profile/edit' || path === 'change-password') {
      return roleId !== 9;
    }

    const allowedRoutes = this.flattenMenuRoutes(roleMenus[roleId] || []);
    const hasMenuAccess = allowedRoutes.some(route => this.isPathWithin(path, route));
    const requiredMenuRoutes = Object.entries(menuRouteAliases)
      .filter(([routePrefix]) => this.isPathWithin(path, routePrefix))
      .flatMap(([, routes]) => routes);
    const hasAliasedMenuAccess = requiredMenuRoutes.some(route =>
      allowedRoutes.some(allowedRoute => this.isPathWithin(route, allowedRoute))
    );

    if (hasMenuAccess || hasAliasedMenuAccess) {
      return true;
    }

    return this.router.createUrlTree(['/home']);
  }

  private flattenMenuRoutes(items: NavItem[]): string[] {
    return items.reduce((routes: string[], item) => {
      if (item.route) {
        routes.push(this.normalizePath(item.route));
      }
      if (item.children?.length) {
        routes.push(...this.flattenMenuRoutes(item.children));
      }
      return routes;
    }, []);
  }

  private normalizePath(path: string): string {
    return path.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, '').toLowerCase();
  }

  private isPathWithin(path: string, prefix: string): boolean {
    return path === prefix || path.startsWith(`${prefix}/`);
  }
}
