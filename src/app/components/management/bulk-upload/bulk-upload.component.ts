import { Component, OnInit } from '@angular/core';
import { ToasterService } from '../../../services/toaster.service';
import { BulkUploadService } from '../../../services/bulk-upload.service';
import { ServiceControlService } from '../../../services/service-control.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-bulk-upload',
  templateUrl: './bulk-upload.component.html',
  styleUrl: './bulk-upload.component.scss'
})

export class BulkUploadComponent implements OnInit {
  importFile: File | null = null;
  importFileType: string | null = '';
  status = '';
  selectedDate = '';
  isDragging = false;

  constructor
    (
      private bulkUploadService: BulkUploadService,
      private toasterService: ToasterService,
      private svc: ServiceControlService,
      private datePipe: DatePipe
    ) { }

  ngOnInit(): void {
    this.refreshStatus();
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.setImportFile(file, input);
    }
  }

  onFileDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onFileDragLeave(event: DragEvent): void {
    event.preventDefault();
    const dropzone = event.currentTarget;
    if (dropzone instanceof HTMLElement && event.relatedTarget instanceof Node
      && dropzone.contains(event.relatedTarget)) {
      return;
    }
    this.isDragging = false;
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    const file = event.dataTransfer?.files.item(0);
    if (file) {
      this.setImportFile(file);
    }
  }

  private setImportFile(file: File, input?: HTMLInputElement): void {
    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      this.importFile = null;
      if (input) {
        input.value = '';
      }
      this.toasterService.showMessage('Only .xlsx files are supported.');
      return;
    }

    this.importFile = file;
  }

  // Upload file to the backend
  uploadFile(): void {
    if (this.importFile && this.importFileType != '') {
      const formData = new FormData();
      formData.append('importFile', this.importFile);
      formData.append('importType', this.importFileType || '');
      formData.append('SelectedDate', this.datePipe.transform(this.selectedDate, 'yyyy-MM-dd') || '');

      this.bulkUploadService.uploadFile(formData).subscribe((res) => {
        if (res.statusCode == 200) {
          this.toasterService.showMessage(res.data);
          this.importFileType = '';
          this.importFile = null;
          this.selectedDate = '';
        }
        else {
          this.toasterService.showMessage(res.message);
        }
        this.resetControls();
      });
    }
    else {
      this.toasterService.showMessage('Please select both import file type and file to process further.');
    }
  }

  startService() {
    this.svc.startService().subscribe(() => this.refreshStatus());
  }

  stopService() {
    this.svc.stopService().subscribe(() => this.refreshStatus());
  }

  refreshStatus() {
    this.svc.getStatus().subscribe(s => this.status = s);
  }

  resetControls() {
    this.importFileType = "";
    this.importFile = null;

    // Clear input field manually
    const fileInput = document.getElementById("fileUpload") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  }

  downloadTargetFile(): void {
    if( this.selectedDate == '') {
      this.toasterService.showMessage('Please select month to download target file.');
      return;
    }
    var requestBody = {
      fromDate: this.datePipe.transform(this.selectedDate, 'yyyy-MM-dd')
    }
    this.bulkUploadService.downloadTargetFile(requestBody);
  }

  downloadTemplate(): void {
    if( this.importFileType == '') {
      this.toasterService.showMessage('Please select import file type to download template.');
      return;
    }
    this.bulkUploadService.downloadTemplate(this.importFileType);
  }

}
