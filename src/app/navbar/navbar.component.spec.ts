import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;

  beforeEach(async () => {
    localStorage.removeItem('movieapp-theme');
    document.documentElement.removeAttribute('data-theme');
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem('movieapp-theme');
    document.documentElement.removeAttribute('data-theme');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle the selected theme', () => {
    const button = fixture.nativeElement.querySelector(
      '.theme-toggle'
    ) as HTMLButtonElement;

    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
    button.click();
    fixture.detectChanges();

    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('should keep the About page out of the navbar', () => {
    const links = fixture.nativeElement.querySelectorAll(
      '.navbar-nav .nav-link'
    ) as NodeListOf<HTMLAnchorElement>;

    expect(
      [...links].some((link) => link.textContent?.trim() === 'About Us')
    ).toBeFalse();
    expect(links.length).toBe(8);
  });
});
