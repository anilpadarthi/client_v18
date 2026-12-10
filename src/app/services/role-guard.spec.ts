import { TestBed } from '@angular/core/testing';
import { Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { WebstorgeService } from './web-storage.service';
import { RoleGuard } from './role-guard';

describe('RoleGuard', () => {
  let guard: RoleGuard;
  let currentRoleId: number;
  let router: Router;

  beforeEach(() => {
    currentRoleId = 4;
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        RoleGuard,
        {
          provide: WebstorgeService,
          useValue: { getUserInfo: () => ({ userRoleId: currentRoleId }) }
        }
      ]
    });

    guard = TestBed.inject(RoleGuard);
    router = TestBed.inject(Router);
  });

  it('blocks an agent from the user list and redirects to home', () => {
    const result = guard.canActivate(null!, { url: '/users' } as RouterStateSnapshot);

    expect(result instanceof UrlTree).toBeTrue();
    if (result instanceof UrlTree) {
      expect(router.serializeUrl(result)).toBe('/home');
    }
  });

  it('allows an agent to open an editor linked from an allowed menu page', () => {
    const result = guard.canActivate(null!, { url: '/area/edit/12' } as RouterStateSnapshot);

    expect(result).toBeTrue();
  });

  it('allows HR to access the user list', () => {
    currentRoleId = 5;

    const result = guard.canActivate(null!, { url: '/users' } as RouterStateSnapshot);

    expect(result).toBeTrue();
  });
});
