import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Toast } from 'primeng/toast';
import { SatConfirmDialog, SatToastMessage } from 'sat-prime/ui';

@Component({
  imports: [RouterOutlet, ConfirmDialog, Toast, SatConfirmDialog, SatToastMessage],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
