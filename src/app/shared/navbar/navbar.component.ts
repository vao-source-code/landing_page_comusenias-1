import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

export interface NavItem {
  label: string;
  route: string;
  fragment?: string;
  exact?: boolean;
}

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, OnDestroy {
  public isMenuOpen = false;
  public activeKey = 'inicio';
  public isScrolled = false;

  private scrollListener?: () => void;
  private routerSub?: Subscription;

  public readonly navItems: NavItem[] = [
    { label: 'inicio', route: '/', exact: true },
    { label: 'nosotros', route: '/', fragment: 'fundadores' },
    { label: 'probar demo', route: '/', fragment: 'probar-demo' },
    { label: 'ayudanos', route: '/ayudanos' },
    { label: 'contacto', route: '/contacto' },
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.syncActiveFromUrl(this.router.url);
    this.routerSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.syncActiveFromUrl(e.urlAfterRedirects));

    if (typeof window !== 'undefined') {
      this.scrollListener = () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
        this.isScrolled = scrollTop > 20;
      };
      window.addEventListener('scroll', this.scrollListener, { passive: true });
      this.scrollListener();
    }
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
    if (this.scrollListener && typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.scrollListener);
    }
  }

  private syncActiveFromUrl(url: string): void {
    const [path, fragment] = url.split('#');
    if (fragment === 'probar-demo') {
      this.activeKey = 'probar demo';
    } else if (fragment === 'fundadores' || path.startsWith('/sobre-nosotros') || path.startsWith('/about')) {
      this.activeKey = 'nosotros';
    } else if (path === '/' || path === '' || path === '/ios') {
      this.activeKey = 'inicio';
    } else if (path.startsWith('/ayudanos')) {
      this.activeKey = 'ayudanos';
    } else if (path.startsWith('/contacto') || path.startsWith('/contact')) {
      this.activeKey = 'contacto';
    } else {
      this.activeKey = '';
    }
  }

  public toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  public closeMenu(key?: string): void {
    if (key !== undefined) {
      this.activeKey = key;
    }
    this.isMenuOpen = false;
  }
}
