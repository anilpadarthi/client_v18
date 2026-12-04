import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { OrderService } from '../../../services/order.service';
import { OutstandingBalanceDialogComponent } from '../outstanding-balance-dialog/outstanding-balance-dialog.component';
import { WebstorgeService } from '../../../services/web-storage.service';
import { PopupTableComponent } from '../../common/popup-table/popup-table.component';
import { ToasterService } from '../../../services/toaster.service';
import { forkJoin } from 'rxjs';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-un-paid-orders',
  templateUrl: './un-paid-orders.component.html',
  styleUrl: './un-paid-orders.component.scss'
})
export class UnPaidOrdersComponent implements OnInit {

  unPaidOrderList: any[] = [];
  outstandingBalance = 0;

  displayedColumns = [
    'userName',
    'balanceAmount',
    'action',
  ];
  userRole: string | null = null;
  downloadingAll = false;
  downloadingUserIds = new Set<any>();

  constructor(
    private orderService: OrderService,
    private dialog: MatDialog,
    private webstorgeService: WebstorgeService,
    private toasterService: ToasterService
  ) {

    this.userRole = this.webstorgeService.getUserRole();
  }

  ngOnInit(): void {
    if (this.userRole != 'Retailer') {
      this.orderService.getUnPaidOrders().subscribe((res) => {
        this.unPaidOrderList = res.data;

        this.outstandingBalance = this.unPaidOrderList.reduce(
          (sum, order) => sum + (order.balanceAmount || 0),
          0
        );

        if (this.outstandingBalance > 0) {
          this.openOutstandingBalanceDialog();
        }
      });
    }
  }

  openOutstandingBalanceDialog(): void {
    this.dialog.open(OutstandingBalanceDialogComponent, {
      width: '420px',
      data: {
        title: 'Outstanding Balance Alert',
        message: 'You currently have an outstanding balance that needs attention.',
        amount: this.outstandingBalance,
      },
      disableClose: true,
    });
  }

  viewAgentBalanceHistory(userId: any): void {

    this.orderService.getUnPaidOrderList(userId).subscribe((res) => {
          var data = {
            result: res.data,
            headerName: 'Order History'
          }
          this.dialog.open(PopupTableComponent, {
            data
          });
        });
  }

  downloadAgentOrders(agent: any): void {
    this.downloadingUserIds.add(agent.userId);
    this.orderService.getUnPaidOrderList(agent.userId).subscribe({
      next: (res) => {
        this.downloadingUserIds.delete(agent.userId);
        const orders = this.addAgentDetails(res.data || [], agent);
        this.exportOrders(orders, `Outstanding_Orders_${agent.userId}`);
      },
      error: () => {
        this.downloadingUserIds.delete(agent.userId);
        this.toasterService.showMessage('Unable to download outstanding orders.');
      }
    });
  }

  downloadAllOrders(): void {
    if (this.unPaidOrderList.length === 0) {
      this.toasterService.showMessage('No outstanding orders available for download.');
      return;
    }

    this.downloadingAll = true;
    const requests = this.unPaidOrderList.map((agent: any) =>
      this.orderService.getUnPaidOrderList(agent.userId)
    );

    forkJoin(requests).subscribe({
      next: (responses) => {
        this.downloadingAll = false;
        const orders = responses.flatMap((res: any, index: number) =>
          this.addAgentDetails(res.data || [], this.unPaidOrderList[index])
        );
        this.exportOrders(orders, 'Outstanding_Orders');
      },
      error: () => {
        this.downloadingAll = false;
        this.toasterService.showMessage('Unable to download outstanding orders.');
      }
    });
  }

  private addAgentDetails(orders: any[], agent: any): any[] {
    return orders.map((order: any) => ({
      agentId: agent.userId,
      agentName: agent.userName,
      ...order
    }));
  }

  private exportOrders(orders: any[], fileName: string): void {
    if (orders.length === 0) {
      this.toasterService.showMessage('No outstanding orders available for download.');
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(orders);
    const workbook: XLSX.WorkBook = {
      Sheets: { Orders: worksheet },
      SheetNames: ['Orders']
    };
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    saveAs(blob, `${fileName}.xlsx`);
  }
}
