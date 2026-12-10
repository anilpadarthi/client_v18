import { Component, HostListener, ViewChild, OnInit, AfterViewInit } from '@angular/core';
import { OrderService } from '../../../services/order.service';
import { LookupService } from '../../../services/lookup.service';
import { CommissionStatementService } from '../../../services/commissionStatement.service';
import { ToasterService } from '../../../services/toaster.service';
import { OnFieldService } from '../../../services/on-field.service';
import { ShopService } from '../../../services/shop.service';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { WebstorgeService } from '../../../services/web-storage.service';
import { MatSidenav } from '@angular/material/sidenav';

@Component({
  selector: 'app-open-accessories',
  templateUrl: './open-accessories.component.html',
  styleUrl: './open-accessories.component.scss'
})

export class OpenAccessoriesComponent implements OnInit, AfterViewInit {

  @ViewChild('sidenav') sidenav!: MatSidenav;
  isMobile: boolean = false;

  showFiller = false;
  isLoading = false;

  isMainView = true;
  isCartView = false;
  isDisplayCatgories = true;
  isDisplaySubCatgories = false;
  isDisplayProducts = false;
  isDisplayProductDetails = false;
  categories: any[] = [];
  subCategories: any[] = [];
  products: any[] = [];
  selectedProduct: any = null;
  searchText = '';
  selectedCategoryId: number | null = null;
  selectedSubCategoryId: number | null = null;

  get visibleProducts(): any[] {
    const search = this.searchText.trim().toLowerCase();
    if (!search) return this.products;
    return this.products.filter((item: any) =>
      `${item.productName || ''} ${item.productCode || ''}`.toLowerCase().includes(search)
    );
  }

  constructor(
    private orderService: OrderService,
  ) {
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  checkScreenSize() {
    this.isMobile = window.innerWidth < 1200;
    this.closeSidebar();
  }

  toggleSidebar() {
    this.sidenav.toggle();
  }

  closeSidebar() {
    if (this.isMobile) {
      this.sidenav?.close();
    }
  }

  ngAfterViewInit() {
    // Ensure sidenav updates correctly after view initialization
    setTimeout(() => {
      this.sidenav.opened = !this.isMobile;
    });
  }

  ngOnInit(): void {
    this.orderService.getShoppingPageDetails().subscribe((res) => {
      let categories = res.data?.categories;
      categories?.forEach((category: any) => {
        category.image = environment.backend.host + '/' + category.image;
        category.subCategories?.forEach((subCategory: any) => {
          subCategory.image = environment.backend.host + '/' + subCategory.image;
        });
      });
      this.categories = categories;
    });

  }

  loadProducts(categoryId: number, subCategoryId: number) {
    this.selectedCategoryId = categoryId;
    this.selectedSubCategoryId = subCategoryId;
    const category = this.categories.find(item => item.categoryId === categoryId);
    if (category) {
      this.subCategories = category.subCategories || [];
    }
    this.isDisplayProducts = true;
    this.isDisplayCatgories = false;
    this.isDisplaySubCatgories = false;
    this.isCartView = false;
    this.isMainView = true;
    this.isDisplayProductDetails = false;
    this.orderService.getProductList(categoryId, subCategoryId).subscribe((res) => {
      res.data?.forEach((e: any) =>
        e.productImage = environment.backend.host + '/' + e.productImages?.[0]?.image
      );
      this.products = res.data;
      this.products?.forEach(e => e.salePrice = e.productPrices[0].salePrice);
    });
    this.closeSidebar();
  }

  loadSubCategories(item: any) {
    this.selectedCategoryId = item.categoryId;
    this.selectedSubCategoryId = null;
    this.isDisplayProducts = false;
    this.isDisplayCatgories = false;
    this.isDisplaySubCatgories = true;
    this.isCartView = false;
    this.isMainView = true;
    this.isDisplayProductDetails = false;
    this.subCategories = item.subCategories;
  }

  backToPreviousSection(): void {
    this.isDisplayProductDetails = false;
    this.isCartView = false;
    this.isMainView = true;

    if (this.isDisplayProducts) {
      const returnToSubCategories = this.selectedCategoryId != null && this.selectedSubCategoryId != null;
      this.isDisplayProducts = false;
      this.isDisplaySubCatgories = returnToSubCategories;
      this.isDisplayCatgories = !returnToSubCategories;
      this.selectedSubCategoryId = null;
      if (!returnToSubCategories) {
        this.selectedCategoryId = null;
      }
    } else if (this.isDisplaySubCatgories) {
      this.isDisplaySubCatgories = false;
      this.isDisplayCatgories = true;
      this.selectedCategoryId = null;
      this.selectedSubCategoryId = null;
    }

    window.scrollTo(0, 0);
  }

  selectCategory(categoryId: number): void {
    this.selectedCategoryId = categoryId;
    this.selectedSubCategoryId = null;
  }

  clearSearch(): void {
    this.searchText = '';
  }

  getCategoryIcon(categoryName: string): string {
    const name = (categoryName || '').toLowerCase();
    if (name.includes('adaptor')) return 'power';
    if (name.includes('audio')) return 'headphones';
    if (name.includes('battery')) return 'battery_full';
    if (name.includes('bike')) return 'pedal_bike';
    if (name.includes('body') || name.includes('spray')) return 'spray';
    if (name.includes('bundle')) return 'layers';
    if (name.includes('cable')) return 'cable';
    if (name.includes('car')) return 'directions_car';
    if (name.includes('liquid')) return 'water_drop';
    if (name.includes('cutlery')) return 'restaurant';
    if (name.includes('extension')) return 'cable';
    if (name.includes('gift') || name.includes('extra')) return 'redeem';
    if (name.includes('fan')) return 'toys_fan';
    if (name.includes('flash') || name.includes('memory')) return 'sim_card';
    return 'category';
  }

  loadNewArrivals() {
    this.selectedCategoryId = null;
    this.selectedSubCategoryId = null;
    this.isDisplayProducts = true;
    this.isDisplayCatgories = false;
    this.isDisplaySubCatgories = false;
    this.isCartView = false;
    this.isMainView = true;
    this.isDisplayProductDetails = false;
    this.orderService.loadNewArrivals().subscribe((res) => {
      res.data?.forEach((e: any) => e.productImage = environment.backend.host + '/' + e.productImages?.[0]?.image);
      this.products = res.data;
      this.products?.forEach(e => e.salePrice = e.productPrices[0].salePrice);
    });
    this.closeSidebar();
  }


  viewProductDetails(item: any): void {
    this.isDisplayProductDetails = true;
    this.isCartView = false;
    this.isMainView = false;
    this.selectedProduct = item;
  }

  onBackFromDetails() {
    this.isDisplayProductDetails = false;
    this.isDisplayProducts = true;
    this.isMainView = true;
    this.isCartView = false;
  }

}
