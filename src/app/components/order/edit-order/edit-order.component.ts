import { Component, HostListener, ViewChild, OnInit, AfterViewInit } from '@angular/core';
import { OrderService } from '../../../services/order.service';
import { ToasterService } from '../../../services/toaster.service';
import { OnFieldService } from '../../../services/on-field.service';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { MatSidenav } from '@angular/material/sidenav';
import { WebstorgeService } from '../../../services/web-storage.service';

@Component({
  selector: 'app-edit-order',
  templateUrl: './edit-order.component.html',
  styleUrl: './edit-order.component.scss'
})

export class EditOrderComponent implements OnInit, AfterViewInit {

  @ViewChild('sidenav') sidenav!: MatSidenav;
  isMobile: boolean = false;

  commissionAmount = 0.00;
  minimumCartAmount = 25.00;
  OrderPaymentTypeId = 0;
  OriginalOrderAmount = 0.00;
  showFiller = false;
  isVAT = false;
  totalVatAmount = 0.00;
  subTotal = 0.00;
  netTotal = 0.00;
  deliveryCharges = 0.00;
  discountAmount = 0.00;
  grandTotal = 0.00;
  discountPercentage = 10.00;
  vatPercentage = 20.00;
  grandTotalWithVAT = 0.00;
  grandTotalWithOutVAT = 0.00;

  cartItems: any[] = [];
  isCartView = false;
  isMainView = true;
  isDisplayCatgories = true;
  isDisplaySubCatgories = false;
  isDisplayProducts = false;
  categories: any[] = [];
  subCategories: any[] = [];
  products: any[] = [];
  totalProducts: any[] = [];
  shopId: any = null;
  orderId: any = null;
  shippingAddress: any = null;
  selectedProduct: any = null;
  isDisplayProductDetails = false;
  isAdmin = false;
  isHideTemporarly = false;
  userRole = '';
  searchText = '';
  selectedCategoryId: number | null = null;
  selectedSubCategoryId: number | null = null;

  constructor(
    private orderService: OrderService,
    private onFieldService: OnFieldService,
    private toasterService: ToasterService,
    private route: ActivatedRoute,
    private webstorgeService: WebstorgeService,
  ) {
    this.checkScreenSize();
  }

  displayedColumns: string[] = [
    'productName',
    'productCode',
    'salePrice',
    'quantity',
    'netAmount',
    //'total',
    'action'
  ];

  get visibleProducts(): any[] {
    const search = this.searchText.trim().toLowerCase();
    if (!search) return this.products;
    return this.products.filter((item: any) =>
      `${item.productName || ''} ${item.productCode || ''}`.toLowerCase().includes(search)
    );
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
    this.orderId = Number(this.route.snapshot.paramMap.get('id'));
    this.userRole = this.webstorgeService.getUserRole();
    if (this.userRole == 'Admin' || this.userRole == 'SuperAdmin' || this.userRole == 'OperationalManager') {
      this.isAdmin = true;
    }
    this.orderService.getShoppingPageDetails().subscribe((res) => {
      let categories = res.data?.categories;
      if (!this.isAdmin) {
        categories = categories.filter((c: any) => c.categoryId != 43 && c.categoryId != 65);
      }
      categories?.forEach((category: any) => {
        category.image = environment.backend.host + '/' + category.image;
        category.subCategories?.forEach((subCategory: any) => {
          subCategory.image = environment.backend.host + '/' + subCategory.image;
        });
      });
      this.categories = categories;
    });

    if (this.orderId) {
      this.orderService.getById(this.orderId).subscribe((res) => {
        this.shopId = res.data.shopId;
        this.cartItems = res.data.items.filter((f: any) => f.isBundleProduct == 0);
        this.deliveryCharges = res.data.deliveryCharges;
        this.vatPercentage = res.data.vatPercentage;
        this.discountPercentage = res.data.discountPercentage;
        this.isVAT = res.data.isVAT;
        this.OrderPaymentTypeId = res.data.orderPaymentTypeId;
        this.OriginalOrderAmount = res.data.totalWithOutVATAmount;
        this.cartItems.forEach((e: any) => {
          e.netAmount = e.qty * e.salePrice;
          e.vatAmount = (e.netAmount * this.vatPercentage) / 100;
          e.productImage = environment.backend.host + '/' + e.productImage;
        });

        this.updateCalculations();
        this.isCartView = true;
        this.isMainView = false;
      });
    }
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
      res.data?.forEach((e: any) => e.productImage = environment.backend.host + '/' + e.productImages?.[0]?.image);
      this.products = res.data.filter((s: any) => s.isOutOfStock != true);
      this.products?.forEach(e => {
        e.salePrice = e.productPrices[0].salePrice;
        e.hasPriceStructure = e.productPrices.length > 1;
        e.lowestPrice = Math.min(...e.productPrices.map((p: any) => p.salePrice));
        e.qty = this.cartItems.find(item => item.productId === e.productId)?.qty || 0;
      });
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

  addToCart(item: any): void {
    if (item.qty == 0 || item.qty == null || item.qty == undefined) {
      item.qty = 1;
    }
    const existingItem = this.cartItems.find(cartItem => cartItem.productId === item.productId);

    if (!existingItem) {
      item.netAmount = Number(item.qty) * item.salePrice;
      item.vatAmount = (item.netAmount * this.vatPercentage) / 100;
      this.cartItems.push(item);
    }
    this.updateCalculations();
  }

  updateCartItemQuantity(item: any, newQuantity: any): void {
    if (newQuantity < 1) {
      this.toasterService.showMessage("Quantity cannot be less than 1.");
      return;
    }
    newQuantity = Number(newQuantity);
    const existingItem = this.cartItems.find(cartItem => cartItem.productId === item.productId);
    existingItem.qty = newQuantity;
    let prodPrice = item.productPrices.filter((f: any) => newQuantity >= f.fromQty && newQuantity <= f.toQty);
    if (prodPrice != null && prodPrice.length > 0) {
      existingItem.salePrice = prodPrice[0].salePrice;
    }
    else {
      existingItem.salePrice = item.productPrices[item.productPrices.length - 1].salePrice;
    }
    existingItem.netAmount = Number(existingItem.qty) * existingItem.salePrice;
    existingItem.vatAmount = (existingItem.netAmount * this.vatPercentage) / 100;
    this.updateCalculations();
  }

  removeCartItem(item: any): void {
    this.cartItems = this.cartItems.filter(cartItem => cartItem.productId !== item.productId);
    this.updateCalculations();
  }

  viewCart(): void {
    this.isCartView = true;
    this.isMainView = false;
    this.isDisplayProductDetails = false;
    this.updateCalculations();
  }

  saveCartToSession(): void {
    sessionStorage.setItem('editcartItems', JSON.stringify(this.cartItems));
  }

  loadCartFromSession(): void {
    const savedCart = sessionStorage.getItem('editcartItems');
    if (savedCart) {
      this.cartItems = JSON.parse(savedCart);
      this.updateCalculations();
    }
  }

  updateSalePrices() {
    // Ensure quantities and prices are numeric and recalculate line totals for every item
    this.cartItems?.forEach(item => {
      item.qty = Number(item.qty || 0);

      if (item.mixMatchGroupId != null) {
        const totalGroupQty = this.cartItems
          .filter(x => x.mixMatchGroupId === item.mixMatchGroupId)
          .reduce((sum, x) => sum + Number(x.qty || 0), 0);

        const prodPrice = (item.productPrices || []).filter((f: any) => totalGroupQty >= f.fromQty && totalGroupQty <= f.toQty);
        if (prodPrice && prodPrice.length > 0) {
          item.salePrice = Number(prodPrice[0].salePrice);
        } else {
          item.salePrice = Number(item.productPrices?.[item.productPrices.length - 1]?.salePrice || item.salePrice || 0);
        }
      } else {
        item.salePrice = Number(item.salePrice || item.productPrices?.[0]?.salePrice || 0);
      }

      item.netAmount = Number((item.qty * item.salePrice) || 0);
      item.vatAmount = Number(((item.netAmount * this.vatPercentage) / 100) || 0);
    });
  }

  updateCalculations() {
    this.updateSalePrices();
    this.subTotal = 0;
    this.netTotal = this.cartItems?.reduce((total, product) => total + Number(product.netAmount || 0), 0) || 0;
    this.netTotal = Number(this.netTotal.toFixed(2));

    this.discountAmount = Number(((this.netTotal * this.discountPercentage) / 100).toFixed(2));
    this.totalVatAmount = Number(((this.netTotal + Number(this.deliveryCharges || 0) - this.discountAmount) * this.vatPercentage / 100).toFixed(2));
    this.subTotal = Number((this.netTotal + this.totalVatAmount).toFixed(2));
    this.grandTotalWithVAT = Number(((this.netTotal + this.totalVatAmount + Number(this.deliveryCharges || 0)) - this.discountAmount).toFixed(2));
    this.grandTotalWithOutVAT = Number((this.netTotal + Number(this.deliveryCharges || 0) - this.discountAmount).toFixed(2));
    this.grandTotal = this.grandTotalWithVAT;
    this.saveCartToSession();
  }

  continueShopping(): void {
    this.isCartView = false;
    this.isMainView = true;
    this.isDisplayCatgories = true;
    this.isDisplaySubCatgories = false;
    this.isDisplayProducts = false;
    this.isDisplayProductDetails = false;
    window.scrollTo(0, 0);
  }

  updateOrder(): void {
    if (this.validateOrderAmount()) {
      const requestBody = {
        orderId: this.orderId,
        shopId: this.shopId,
        shippingAddress: this.shippingAddress,
        items: this.cartItems,
        itemTotal: this.netTotal,
        vatAmount: this.totalVatAmount,
        deliveryCharges: this.deliveryCharges,
        discountAmount: this.discountAmount,
        totalWithVATAmount: this.grandTotalWithVAT,
        totalWithOutVATAmount: this.grandTotalWithOutVAT,
        vatPercentage: this.vatPercentage,
        discountPercentage: this.discountPercentage,
      };
      this.orderService.update(requestBody).subscribe((res) => {
        if (res.statusCode == 200) {
          this.toasterService.showMessage("Updated Successfully.");
          this.cartItems = [];
          setTimeout(() => this.closeWindow(), 2000);
          //window.close();
        }
        else {
          this.toasterService.showMessage(res.message);
        }
      });
    }

  }

  validateOrderAmount(): boolean {
    let isValid = true;

     if (this.cartItems == null || this.cartItems.length == 0) {
      this.toasterService.showMessage("Your cart is empty, please add some products to place an order.");
      return false;
    }
    if (this.OrderPaymentTypeId == 7) {
      if (this.subTotal > this.OriginalOrderAmount) {
        this.toasterService.showMessage("You cannot place order, cart amount exceeds the commission amount.");
        isValid = false;
      }
    }
    else if (this.OrderPaymentTypeId != 8 && !this.isAdmin) {
      if (this.netTotal < this.minimumCartAmount) {
        this.toasterService.showMessage("You cannot place order, minimum cart value should be £ 50.00 pounds.");
        isValid = false;
      }
    }
    return isValid;
  }



  closeWindow() {
    window.close();  // Attempt to close the window/tab
  }

  increaseQuantity(item: any) {
    if (item.qty == undefined || item.qty == 0) {
      item.qty = 1;
      this.addToCart(item);
    }
    else if (item.qty > 0) {
      item.qty++;
      this.updateCartItemQuantity(item, item.qty)
    }
  }

  decreaseQuantity(item: any) {
    if (item.qty > 0) {
      item.qty--;
    }
    if (item.qty == 0) {
      this.removeCartItem(item);
    }
  }

  viewProductDetails(item: any): void {
    this.isDisplayProductDetails = true;
    this.isCartView = false;
    this.isMainView = false;
    this.selectedProduct = item;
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
      this.products = res.data.filter((s: any) => s.isOutOfStock != true);
      this.products?.forEach(e => {
        e.salePrice = e.productPrices[0].salePrice;
        e.qty = 0;
      });
    });
    this.closeSidebar();
  }

  onBackFromDetails() {
    this.isDisplayProductDetails = false;
    this.isDisplayProducts = true;
    this.isMainView = true;
    this.isCartView = false;
  }

  getBonusAmount(): void {
    this.onFieldService.onFieildCommissionWalletAmounts(this.shopId).subscribe((res) => {
      if (res.data != null) {
        this.commissionAmount = res.data?.outstandingBonusAmount;
      }
    });
  }

}
