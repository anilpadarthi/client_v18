import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ShopService } from '../../services/shop.service';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-global-search',
  templateUrl: './global-search.component.html',
  styleUrl: './global-search.component.scss'
})
export class GlobalSearchComponent implements OnInit {
  searchQuery: string = '';
  searchResults: any[] = [];
  isLoading = false;
  searchError = '';
  displayedColumns: string[] = ['id', 'shopName', 'postCode', 'address','areaName' ,'userName'];

  constructor(private route: ActivatedRoute, private router: Router, private shopService: ShopService) {}

  ngOnInit() {
    this.route.queryParamMap.pipe(
      map(params => params.get('q')?.trim() || ''),
      tap(query => {
        this.searchQuery = query;
        this.searchResults = [];
        this.searchError = '';
        this.isLoading = Boolean(query);
      }),
      switchMap(query => query
        ? this.shopService.globalShopSearch(query).pipe(
          map(response => response.data || []),
          catchError(() => {
            this.searchError = 'Search failed. Please try again.';
            return of([]);
          })
        )
        : of([])
      )
    ).subscribe(results => {
      this.searchResults = results;
      this.isLoading = false;
    });
  }

  onRowClick(item: any) {
    this.router.navigate(['/onfield', item.areaId, item.shopId]);
  }

}
