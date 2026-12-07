import { Component, EventEmitter, HostListener, Output } from '@angular/core';
import { Router } from '@angular/router';
import { WebstorgeService } from '../services/web-storage.service';
import { navItems } from './sidebar/sidebar-data';
import { AdminItems } from './sidebar/Menus/admin-data';
import { ManagerItems } from './sidebar/Menus/manager-data';
import { AgentItems } from './sidebar/Menus/agent-data';
import { HRItems } from './sidebar/Menus/hr-data';
import { CallCenterItems } from './sidebar/Menus/callcenter-data';
import { WarehouseItems } from './sidebar/Menus/warehouse-data';
import { RetailerItems } from './sidebar/Menus/retailer-data';
import { NavItem } from './sidebar/nav-item/nav-item';

interface ProfileUser {
  userName?: string;
  fullName?: string;
  userRoleId?: number;
  userRole?: {
    roleName?: string;
    RoleName?: string;
  };
  designation?: string;
  userId?: string | number;
}

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrl: './layout-host.component.scss'
})

// export class LayoutComponent implements OnInit {
//   navItems = navItems;
//   @ViewChild('leftsidenav')
//   public sidenav: MatSidenav | any;
//   isDisplaySideMenu = true;
//   //get options from service
//   options: any;
//   resView = false;
//   loggedInUser: any;
//   private layoutChangesSubscription = Subscription.EMPTY;
//   private isMobileScreen = false;
//   private isContentWidthFixed = true;
//   private isCollapsedWidthFixed = false;
//   private htmlElement!: HTMLHtmlElement;

//   get isOver(): boolean {
//     return this.isMobileScreen;
//   }

//   constructor(
//     private settings: CoreService,
//     private breakpointObserver: BreakpointObserver,
//     public navService: NavService,
//     public webstorgeService: WebstorgeService,
//     private router: Router
//   ) {
//     this.options = this.settings.getOptions();
//     this.htmlElement = document.querySelector('html')!;
//     if (this.webstorgeService.getUserInfo()) {
//       var userRole = this.webstorgeService.getUserInfo().userRoleId;
//       switch (userRole) {
//         case 1: this.navItems = AdminItems; break;
//         case 2: this.navItems = AdminItems; break;
//         case 3: this.navItems = ManagerItems; break;
//         case 4: this.navItems = AgentItems; break;
//         case 5: this.navItems = HRItems; break;
//         case 6: this.navItems = WarehouseItems; break;
//         case 7: this.navItems = CallCenterItems; break;
//         case 8: this.navItems = AdminItems; break;
//         case 9: this.navItems = RetailerItems; break;
//         default: this.navItems = navItems; break;
//       }

//       this.htmlElement = document.querySelector('html')!;
//       this.layoutChangesSubscription = this.breakpointObserver
//         .observe([MOBILE_VIEW, TABLET_VIEW, MONITOR_VIEW, BELOWMONITOR])
//         .subscribe((state) => {
//           // SidenavOpened must be reset true when layout changes
//           this.options.sidenavOpened = true;
//           this.isMobileScreen = state.breakpoints[MOBILE_VIEW];
//           if (this.options.sidenavCollapsed == false) {
//             this.options.sidenavCollapsed = state.breakpoints[TABLET_VIEW];
//           }
//           this.isContentWidthFixed = state.breakpoints[MONITOR_VIEW];
//           this.resView = state.breakpoints[BELOWMONITOR];
//         });
//     }
//     else {
//       this.logout();
//     }

//   }

//   ngOnInit(): void {
//     this.loggedInUser = this.webstorgeService.getUserInfo();
//     this.syncExpandedMenu(this.router.url);
//     this.router.events.subscribe((event) => {
//       if (event instanceof NavigationEnd) {
//         this.syncExpandedMenu(event.urlAfterRedirects);
//         this.isDisplaySideMenu = !(
//           event.urlAfterRedirects.includes('create-order') ||
//           event.urlAfterRedirects.includes('edit-order')
//         );
//       }
//     });
//   }

//   ngOnDestroy() {
//     this.layoutChangesSubscription.unsubscribe();
//   }

//   toggleCollapsed() {
//     this.isContentWidthFixed = false;
//     this.options.sidenavCollapsed = !this.options.sidenavCollapsed;
//     this.resetCollapsedState();
//   }

//   resetCollapsedState(timer = 400) {
//     setTimeout(() => this.settings.setOptions(this.options), timer);
//   }

//   onSidenavClosedStart() {
//     this.isContentWidthFixed = false;
//   }

//   onSidenavOpenedChange(isOpened: boolean) {
//     this.isCollapsedWidthFixed = !this.isOver;
//   }

//   get isTablet(): boolean {
//     return this.resView;
//   }

//   logout(): void {
//     this.webstorgeService.logout();
//   }

//   expanded = new Set<string | undefined>();

//   toggle(item: any) {
//     if (!item.children) return;
//     if (this.expanded.has(item.displayName)) {
//       this.expanded.delete(item.displayName);
//     } else {
//       this.expanded.add(item.displayName);
//     }
//   }

//   private syncExpandedMenu(url: string): void {
//     const currentPath = this.normalizeRoute(url);
//     const activeGroup = this.navItems.find(item =>
//       item.children?.some(child => {
//         const childPath = this.normalizeRoute(child.route || '');
//         return childPath &&
//           (currentPath === childPath || currentPath.startsWith(`${childPath}/`));
//       })
//     );

//     this.expanded.clear();
//     if (activeGroup?.displayName) {
//       this.expanded.add(activeGroup.displayName);
//     }
//   }

//   private normalizeRoute(route: string): string {
//     return route.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, '').toLowerCase();
//   }

//   isExternal(route?: string): boolean {
//     if (!route) return false;
//     return /^https?:\/\//i.test(route);
//   }

//   onItemSelected(item: NavItem) {

//     if (item.target && item.displayName == 'Open Accessories') {
//       // if(item.route == 'accessories/sim-request'){
//       //   let loggedInUserId = this.webstorgeService.getUserInfo().userId;
//       //   item.route+=`/${loggedInUserId}`;
//       // }
//       const fullPath = this.router.serializeUrl(
//         this.router.createUrlTree([item.route])
//       );
//       window.open(fullPath, '_blank');
//       if (this.isOver) this.sidenav?.close();
//     }
//     else if (item.target && item.displayName == 'Request Sims') {

//       const fullPath = this.router.serializeUrl(
//         this.router.createUrlTree([item.route])
//       );
//       window.open(fullPath, '_blank');
//       if (this.isOver) this.sidenav?.close();
//     }
//     else if (item.route == 'retailer/accessories/create-order') {
//       const fullPath = this.router.serializeUrl(
//         this.router.createUrlTree([item.route + "/" + this.loggedInUser.userId + "/COD"])
//       );

//       window.open(fullPath, '_blank');
//       if (this.isOver) this.sidenav?.close();
//     }
//     else {
//       this.router.navigate([item.route]);
//     }
//     if (this.isOver)
//       this.sidenav?.close();

//   }

//   onNavItemClick(): void {
//     if (this.isOver) {
//       this.sidenav?.close();
//     }
//   }
// }
export class LayoutComponent {
  @Output() loggedOut = new EventEmitter<void>();

  sidebarOpen = true;
  expandedMenu: string | null = null;
  profileMenuOpen = false;
  mobileSearchOpen = false;
  sidebarMenus: NavItem[] = [];
  loggedInUser: ProfileUser | null = null;
  private searchRefreshId = 0;
  private isMobileViewport = typeof window !== 'undefined' && window.innerWidth <= 768;

  constructor(
    public webstorgeService: WebstorgeService,
    private router: Router
  ) {
    this.sidebarOpen = !this.isMobileViewport;
    this.loggedInUser = this.webstorgeService.getUserInfo();
    if (this.loggedInUser) {
      switch (this.loggedInUser.userRoleId) {
        case 1: this.sidebarMenus = AdminItems; break;
        case 2: this.sidebarMenus = AdminItems; break;
        case 3: this.sidebarMenus = ManagerItems; break;
        case 4: this.sidebarMenus = AgentItems; break;
        case 5: this.sidebarMenus = HRItems; break;
        case 6: this.sidebarMenus = WarehouseItems; break;
        case 7: this.sidebarMenus = CallCenterItems; break;
        case 8: this.sidebarMenus = AdminItems; break;
        case 9: this.sidebarMenus = RetailerItems; break;
        default: this.sidebarMenus = navItems; break;
      }
      this.syncExpandedMenu(this.router.url);
    }
    else {
      this.logout();
    }

  }

  setMenu(menu: string): void {
    if (menu === 'My Profile') {
      const route = this.loggedInUser?.userRoleId === 9 ? 'retailer/profile' : 'profile/edit';
      this.router.navigate(this.routeLink(route));
      return;
    }

    const item = this.findNavItem(menu, this.sidebarMenus);
    if (item?.route) this.router.navigate(this.routeLink(item.route));
  }

  toggleMenu(item: NavItem): void {
    const menu = item.displayName || '';
    if (!this.sidebarOpen) {
      this.sidebarOpen = true;
      this.expandedMenu = menu;
      return;
    }

    this.expandedMenu = this.expandedMenu === menu ? null : menu;
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (typeof window === 'undefined') return;
    if (window.innerWidth > 560) this.mobileSearchOpen = false;
    const isMobileViewport = window.innerWidth <= 768;
    if (isMobileViewport !== this.isMobileViewport) {
      this.isMobileViewport = isMobileViewport;
      this.sidebarOpen = !isMobileViewport;
    }
  }

  collapseExpandedMenus(): void {
    this.expandedMenu = null;
    this.closeSidebarOnMobile();
  }

  closeSidebarOnMobile(): void {
    if (this.isMobileViewport) this.sidebarOpen = false;
  }

  openMobileSearch(input: HTMLInputElement): void {
    this.mobileSearchOpen = true;
    setTimeout(() => input.focus());
  }

  closeMobileSearch(): void {
    this.mobileSearchOpen = false;
  }

  isBootstrapIcon(iconName: string): boolean {
    return iconName.startsWith('bi-');
  }

  get profileName(): string {
    return this.loggedInUser?.userName?.trim() ||
      this.loggedInUser?.fullName?.trim() ||
      'User';
  }

  get profileDesignation(): string {
    const role = this.loggedInUser?.userRole;
    return role?.RoleName?.trim() ||
      role?.roleName?.trim() ||
      this.loggedInUser?.designation?.trim() ||
      'User';
  }

  get profileInitials(): string {
    return this.profileName
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase() || 'U';
  }

  routeLink(route?: string): string[] {
    if (!route) return ['/'];
    const path = route.replace(/^\/+/, '');
    return [`/${path}`];
  }

  menuHref(item: NavItem): string {
    let route = item.route || '';
    if (/^https?:\/\//i.test(route)) return route;

    if (route === 'retailer/accessories/create-order') {
      const userId = this.webstorgeService.getUserInfo()?.userId;
      if (userId) route = `${route}/${userId}/COD`;
    }

    return this.router.serializeUrl(
      this.router.createUrlTree([`/${route.replace(/^\/+/, '')}`])
    );
  }

  isMenuActive(item: NavItem): boolean {
    return this.isRouteActive(item.route) ||
      Boolean(item.children?.some(child => this.isRouteActive(child.route)));
  }

  private isRouteActive(route?: string): boolean {
    if (!route || /^https?:\/\//i.test(route)) return false;
    const activePath = this.normalizeRoute(this.router.url);
    const itemPath = this.normalizeRoute(route);
    return Boolean(itemPath) &&
      (activePath === itemPath || activePath.startsWith(`${itemPath}/`));
  }

  private syncExpandedMenu(url: string): void {
    const activePath = this.normalizeRoute(url);
    const activeGroup = this.sidebarMenus.find(item =>
      item.children?.some(child => {
        const childPath = this.normalizeRoute(child.route || '');
        return childPath &&
          (activePath === childPath || activePath.startsWith(`${childPath}/`));
      })
    );
    this.expandedMenu = activeGroup?.displayName || null;
  }

  private normalizeRoute(route: string): string {
    return route.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, '').toLowerCase();
  }

  private findNavItem(displayName: string, items: NavItem[]): NavItem | undefined {
    const normalizedName = displayName.trim().toLowerCase();
    for (const item of items) {
      if (item.displayName?.trim().toLowerCase() === normalizedName) return item;
      const childMatch = item.children?.length
        ? this.findNavItem(displayName, item.children)
        : undefined;
      if (childMatch) return childMatch;
    }
    return undefined;
  }

  logout(): void {
    this.profileMenuOpen = false;
    this.expandedMenu = null;
    this.webstorgeService.logout();
    this.loggedOut.emit();
  }

  onSearchEnter(searchText: string): void {
    const query = searchText.trim();
    if (!query) return;

    this.mobileSearchOpen = false;
    this.closeSidebarOnMobile();
    this.searchRefreshId += 1;
    void this.router.navigate(['/global-search'], {
      queryParams: { q: query, refresh: this.searchRefreshId },
    });
  }
}