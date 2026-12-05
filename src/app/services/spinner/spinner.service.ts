import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SpinnerService {
  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  public readonly loading$ = this.loadingSubject.asObservable();

  private readonly activeRequests = new Set<symbol>();
  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly minimumVisibleTime = 200;

  trackRequest(): () => void {
    const requestId = Symbol('http-request');
    this.activeRequests.add(requestId);

    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }

    this.loadingSubject.next(true);

    return () => {
      if (!this.activeRequests.delete(requestId) || this.activeRequests.size > 0) {
        return;
      }

      this.hideTimer = setTimeout(() => {
        this.hideTimer = null;
        if (this.activeRequests.size === 0) {
          this.loadingSubject.next(false);
        }
      }, this.minimumVisibleTime);
    };
  }
}
