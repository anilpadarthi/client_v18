import { Component } from '@angular/core';

@Component({
  selector: 'app-branding',
  template: `
    <div class="brand">
      <a class="brand-link" routerLink="/home" aria-label="Leap-Tel home">
        <img class="brand-logo" src="assets/images/logos/logo.png" alt="">
        <span class="brand-copy">
          <span class="brand-name">Leap<span class="brand-name-accent">-Tel</span></span>
          <span class="brand-tagline">The Telco You Can Trust</span>
        </span>
      </a>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      flex: 1 1 auto;
      min-width: 0;
    }

    .brand {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      width: 100%;
      min-height: 82px;
      padding: 12px 20px;
      background: #101010;
    }

    .brand-link {
      display: flex;
      align-items: center;
      gap: 5px;
      color: #fff;
      text-decoration: none;
    }

    .brand-logo {
      flex: 0 0 55px;
      width: 55px;
      height: 60px;
      object-fit: contain;
    }

    .brand-copy {
      display: flex;
      flex-direction: column;
      white-space: nowrap;
    }

    .brand-name {
      color: #fff;
      font-family: Georgia, serif;
      font-size: 26px;
      font-weight: 700;
      line-height: 0.8;
    }

    .brand-name-accent {
      color: #ed1c24;
    }

    .brand-tagline {
      margin-top: 5px;
      color: #a6a6a6;
      font-size: 10px;
      letter-spacing: 0.15px;
    }

    :host-context(.sidebarNav-mini) .brand {
      justify-content: center;
      padding-right: 8px;
      padding-left: 8px;
    }

    :host-context(.sidebarNav-mini) .brand-copy {
      display: none;
    }

    :host-context(.sidebarNav-mini .sidebarNav:hover) .brand {
      justify-content: flex-start;
      padding-right: 20px;
      padding-left: 20px;
    }

    :host-context(.sidebarNav-mini .sidebarNav:hover) .brand-copy {
      display: flex;
    }
  `]
})
export class BrandingComponent {
  constructor() { }
}